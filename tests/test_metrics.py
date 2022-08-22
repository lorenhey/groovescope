import pytest
import numpy as np
from groovescope.core.models import Event, ReferenceGrid, Beat
from groovescope.core.metrics import compute_microtiming, compute_relational_timing

def test_laid_back_snare_synthetic():
    # 120 BPM -> 0.5s per beat
    # Beats at 0.0, 0.5, 1.0, 1.5, 2.0
    # Snare on beats 2 and 4 (indices 1 and 3 in 0-indexed if we consider 1,2,3,4)
    # Let's say beat 1=0.0, 2=0.5, 3=1.0, 4=1.5
    beats = [
        Beat(time=0.0, beat_number=1),
        Beat(time=0.5, beat_number=2),
        Beat(time=1.0, beat_number=3),
        Beat(time=1.5, beat_number=4),
    ]
    grid = ReferenceGrid(beats=beats)
    
    # Snare +20ms (0.02s) laid back
    snare_events = [
        Event(time=0.5 + 0.02),
        Event(time=1.5 + 0.02),
    ]
    
    results = compute_microtiming(snare_events, grid)
    assert len(results) == 2
    for res in results:
        assert np.isclose(res["delta_t"], 0.02)
        # Phase should be 0.02 / 0.5 = 0.04
        assert np.isclose(res["phase"], 0.04)

def test_relational_timing():
    kick_events = [
        Event(time=0.0),
        Event(time=1.0),
        Event(time=2.0)
    ]
    
    bass_events = [
        Event(time=0.0 + 0.012), # Bass +12ms after kick
        Event(time=1.0 + 0.010),
        Event(time=2.0 + 0.014)
    ]
    
    res = compute_relational_timing(kick_events, bass_events)
    # Median of 12, 10, 14 is 12
    assert np.isclose(res["median_delta"], 0.012)
    # MAD is median(abs([12,10,14] - 12)) = median([0, 2, 2]) = 2ms
    assert np.isclose(res["mad_delta"], 0.002)
