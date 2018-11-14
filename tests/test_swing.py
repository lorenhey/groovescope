import pytest
import numpy as np
from groovescope.core.models import Event, ReferenceGrid, Beat
from groovescope.core.metrics import compute_swing_ratio, mad

def test_straight_eighths_swing():
    # Straight 8th notes at 120 BPM: intervals of 0.25s
    times = [0.0, 0.25, 0.5, 0.75, 1.0, 1.25, 1.5, 1.75]
    events = [Event(time=t) for t in times]
    grid = ReferenceGrid(beats=[Beat(time=0.0, beat_number=1), Beat(time=0.5, beat_number=2), Beat(time=1.0, beat_number=3), Beat(time=1.5, beat_number=4)])
    
    res = compute_swing_ratio(events, grid)
    assert res["median_ratio"] is not None
    # All consecutive intervals are 0.25, so d1/(d1+d2) = 0.25/0.50 = 0.50 (straight 50:50)
    assert np.isclose(res["median_ratio"], 0.5, atol=1e-3)
    assert np.isclose(res["mad_ratio"], 0.0, atol=1e-3)

def test_mad_empty_and_constant():
    assert mad(np.array([])) == 0.0
    assert mad(np.array([5.0, 5.0, 5.0])) == 0.0
    arr = np.array([10.0, 12.0, 14.0])
    # median = 12.0, diffs = [2.0, 0.0, 2.0], median diff = 2.0
    assert mad(arr) == 2.0
