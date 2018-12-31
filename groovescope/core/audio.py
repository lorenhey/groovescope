"""Carga de audio, detección de ataques y seguimiento de pulso mediante librosa. / Audio loading, onset detection, and beat tracking via librosa."""

import abc
import numpy as np
import librosa
from typing import List, Tuple, Optional
from groovescope.core.models import Event, EventProvenance, Beat

class OnsetDetector(abc.ABC):
    @abc.abstractmethod
    def detect_onsets(self, y: np.ndarray, sr: int) -> List[Event]:
        pass

class BeatTracker(abc.ABC):
    @abc.abstractmethod
    def track_beats(self, y: np.ndarray, sr: int) -> Tuple[List[Beat], np.ndarray]:
        pass

class LibrosaOnsetDetector(OnsetDetector):
    def __init__(self, hop_length: int = 512, backtrack: bool = True):
        self.hop_length = hop_length
        self.backtrack = backtrack

    def detect_onsets(self, y: np.ndarray, sr: int) -> List[Event]:
        onset_env = librosa.onset.onset_strength(y=y, sr=sr, hop_length=self.hop_length)
        onset_frames = librosa.onset.onset_detect(
            onset_envelope=onset_env,
            sr=sr,
            hop_length=self.hop_length,
            backtrack=self.backtrack
        )
        onset_times = librosa.frames_to_time(onset_frames, sr=sr, hop_length=self.hop_length)
        
        events = []
        for i, t in enumerate(onset_times):
            strength = onset_env[onset_frames[i]]
            events.append(Event(
                time=float(t),
                strength=float(strength),
                source=EventProvenance.AUDIO_DETECTED,
                confidence=1.0 # librosa doesn't give confidence directly for onsets in this way, assuming 1.0 for detected
            ))
        return events

class LibrosaBeatTracker(BeatTracker):
    def __init__(self, hop_length: int = 512):
        self.hop_length = hop_length

    def track_beats(self, y: np.ndarray, sr: int) -> Tuple[List[Beat], np.ndarray]:
        # returns beats and tempo trajectory
        onset_env = librosa.onset.onset_strength(y=y, sr=sr, hop_length=self.hop_length)
        tempo, beat_frames = librosa.beat.beat_track(
            onset_envelope=onset_env,
            sr=sr,
            hop_length=self.hop_length
        )
        beat_times = librosa.frames_to_time(beat_frames, sr=sr, hop_length=self.hop_length)
        
        # for dynamic tempo, we can use the time-varying tempo estimation if needed, 
        # but librosa's default beat_track gives global tempo. 
        # Let's get the dynamic tempo map via local estimation:
        dynamic_tempo = librosa.feature.tempo(onset_envelope=onset_env, sr=sr, hop_length=self.hop_length, aggregate=None)
        
        beats = []
        for i, t in enumerate(beat_times):
            beats.append(Beat(
                time=float(t),
                beat_number=(i % 4) + 1, # naive 4/4 assumption for now, to be refined by downbeat tracker
                confidence=1.0
            ))
            
        return beats, dynamic_tempo

def load_audio(path: str) -> Tuple[np.ndarray, int]:
    # Returns mono audio array and sample rate
    y, sr = librosa.load(path, sr=None, mono=True)
    return y, sr
