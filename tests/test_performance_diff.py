import pytest
import numpy as np
from groovescope.core.models import Event, ReferenceGrid, Beat
from groovescope.core.metrics import compare_performances

def test_compare_performances_loose_vs_tight():
    # Grid at 120 BPM: beats at 0.0, 0.5, 1.0, 1.5, 2.0
    grid = ReferenceGrid(beats=[
        Beat(time=0.0, beat_number=1),
        Beat(time=0.5, beat_number=2),
        Beat(time=1.0, beat_number=3),
        Beat(time=1.5, beat_number=4),
    ])
    
    # Take A: Tight pocket (+5ms with 1ms jitter)
    events_a = [
        Event(time=0.5 + 0.005),
        Event(time=1.5 + 0.006),
    ]
    
    # Take B: Laid-back Dilla feel (+25ms with 6ms jitter)
    events_b = [
        Event(time=0.5 + 0.025),
        Event(time=1.5 + 0.031),
    ]
    
    diff = compare_performances(events_a, events_b, grid)
    assert np.isclose(diff["take_a_median_ms"], 5.5, atol=0.1)
    assert np.isclose(diff["take_b_median_ms"], 28.0, atol=0.1)
    assert diff["diff_median_ms"] > 20.0
