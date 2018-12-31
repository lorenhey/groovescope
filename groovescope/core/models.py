"""Modelos de datos de eventos, cuadrícula de referencia, pistas e interpretaciones. / Data models for events, reference grids, tracks, and performances."""

import enum
from dataclasses import dataclass, field
from typing import List, Optional, Dict, Any

class EventProvenance(enum.Enum):
    MIDI = "midi"
    MANUAL = "manual"
    AUDIO_DETECTED = "audio-detected"
    IMPORTED = "imported"

class TrackRole(enum.Enum):
    KICK = "kick"
    SNARE = "snare"
    HIHAT = "hihat"
    BASS = "bass"
    PERCUSSION = "percussion"
    GUITAR = "guitar"
    OTHER = "other"
    CUSTOM = "custom"

@dataclass
class Event:
    time: float
    duration: Optional[float] = None
    strength: Optional[float] = None
    source: EventProvenance = EventProvenance.AUDIO_DETECTED
    confidence: Optional[float] = None
    track: Optional[str] = None
    properties: Dict[str, Any] = field(default_factory=dict) # E.g. pitch, velocity for MIDI

@dataclass
class Beat:
    time: float
    beat_number: int # e.g. 1, 2, 3, 4
    confidence: Optional[float] = None
    is_downbeat: bool = False

@dataclass
class Subdivision:
    time: float
    fraction: float # e.g. 0.5 for eighth note, 0.25 for 16th
    beat_index: int

@dataclass
class Section:
    start_time: float
    end_time: float
    name: str

@dataclass
class ReferenceGrid:
    beats: List[Beat] = field(default_factory=list)
    subdivisions: List[Subdivision] = field(default_factory=list)
    tempo_map: Dict[float, float] = field(default_factory=dict) # time -> BPM

@dataclass
class Track:
    name: str
    role: TrackRole = TrackRole.OTHER
    custom_role: Optional[str] = None
    events: List[Event] = field(default_factory=list)
    audio_path: Optional[str] = None
    midi_path: Optional[str] = None

@dataclass
class Performance:
    name: str
    tracks: Dict[str, Track] = field(default_factory=dict)
    grid: ReferenceGrid = field(default_factory=ReferenceGrid)
    sections: List[Section] = field(default_factory=list)
    latency_offset: float = 0.0 # global latency adjustment
    
    def add_track(self, track: Track):
        self.tracks[track.name] = track
