"""Carga de archivos MIDI con conversión de ticks a segundos y mapa de tempo. / MIDI file loading with tick-to-second conversion and tempo map extraction."""

import mido
from typing import List, Dict, Tuple
from groovescope.core.models import Event, EventProvenance, Track, TrackRole, ReferenceGrid, Beat

def load_midi(path: str) -> Tuple[List[Track], ReferenceGrid]:
    mid = mido.MidiFile(path)
    ticks_per_beat = mid.ticks_per_beat
    
    tempo_map = {} # time in seconds -> BPM
    current_tempo_us = 500000 # default 120 BPM
    
    # We need to map ticks to absolute seconds
    # This requires a pass through the tempo track
    
    # First, let's just use mido's iter_tracks or iterate over messages with their calculated times
    # Actually, mido automatically calculates the absolute time in seconds if you iterate over mid.
    
    tracks_dict = {}
    
    for i, track in enumerate(mid.tracks):
        track_name = f"MIDI Track {i}"
        for msg in track:
            if msg.type == 'track_name':
                track_name = msg.name
                break
        tracks_dict[i] = Track(name=track_name, role=TrackRole.OTHER, midi_path=path)
        
    global_time = 0.0
    # Mido's iterating over the whole file yields messages in time order with msg.time as delta time in seconds
    active_notes = {} # (track_idx, channel, note) -> start_time
    
    for msg in mid:
        global_time += msg.time
        
        if msg.type == 'set_tempo':
            bpm = mido.tempo2bpm(msg.tempo)
            tempo_map[global_time] = bpm
            current_tempo_us = msg.tempo
            
        elif msg.type == 'note_on' or msg.type == 'note_off':
            # Handle velocity 0 as note_off
            is_note_on = msg.type == 'note_on' and msg.velocity > 0
            
            # Since we iterate over mid, we don't directly know the track index of the merged stream easily in this loop,
            # wait, iterating `mid` merges tracks. It might be better to iterate tracks individually 
            # to preserve track separation, but then we must calculate absolute time ourselves.

    # Let's write a proper absolute time calculator per track
    tracks = []
    
    # To get absolute time per track correctly considering tempo changes across the whole file,
    # we can build a tempo map first (tick -> tempo)
    
    tempo_events = [] # (absolute_tick, tempo_us)
    current_tick = 0
    for msg in mido.merge_tracks(mid.tracks):
        current_tick += msg.time
        if msg.type == 'set_tempo':
            tempo_events.append((current_tick, msg.tempo))
            
    if not tempo_events or tempo_events[0][0] > 0:
        tempo_events.insert(0, (0, 500000))
        
    def ticks_to_seconds(ticks: int) -> float:
        seconds = 0.0
        remaining_ticks = ticks
        last_tick = 0
        current_tempo = 500000
        
        for t_tick, t_tempo in tempo_events:
            if t_tick >= ticks:
                break
            delta_ticks = t_tick - last_tick
            seconds += mido.tick2second(delta_ticks, ticks_per_beat, current_tempo)
            remaining_ticks -= delta_ticks
            last_tick = t_tick
            current_tempo = t_tempo
            
        if remaining_ticks > 0:
            seconds += mido.tick2second(remaining_ticks, ticks_per_beat, current_tempo)
            
        return seconds

    # Now parse tracks
    for i, track in enumerate(mid.tracks):
        track_name = f"MIDI Track {i}"
        for msg in track:
            if msg.type == 'track_name':
                track_name = msg.name
                
        t = Track(name=track_name, role=TrackRole.OTHER, midi_path=path)
        
        abs_tick = 0
        active_notes_track = {} # note -> (start_time, velocity)
        
        for msg in track:
            abs_tick += msg.time
            abs_sec = ticks_to_seconds(abs_tick)
            
            if msg.type == 'note_on' and msg.velocity > 0:
                active_notes_track[msg.note] = (abs_sec, msg.velocity)
            elif msg.type == 'note_off' or (msg.type == 'note_on' and msg.velocity == 0):
                if msg.note in active_notes_track:
                    start_sec, velocity = active_notes_track.pop(msg.note)
                    duration = abs_sec - start_sec
                    
                    event = Event(
                        time=start_sec,
                        duration=duration,
                        strength=velocity / 127.0,
                        source=EventProvenance.MIDI,
                        confidence=1.0,
                        track=track_name,
                        properties={"pitch": msg.note, "velocity": velocity}
                    )
                    t.events.append(event)
                    
        if len(t.events) > 0:
            tracks.append(t)
            
    # Reconstruct Grid from tempo map
    grid = ReferenceGrid()
    for t_tick, t_tempo in tempo_events:
        sec = ticks_to_seconds(t_tick)
        bpm = mido.tempo2bpm(t_tempo)
        grid.tempo_map[sec] = bpm
        
    return tracks, grid
