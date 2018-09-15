import numpy as np
from typing import List, Dict, Optional, Tuple
from groovescope.core.models import Event, ReferenceGrid, Beat, Subdivision

def mad(data: np.ndarray) -> float:
    """Median Absolute Deviation"""
    if len(data) == 0:
        return 0.0
    med = np.median(data)
    return np.median(np.abs(data - med))

def compute_microtiming(events: List[Event], grid: ReferenceGrid) -> List[Dict]:
    """
    Assigns events to the nearest subdivision or beat and calculates delta_t and phase.
    """
    results = []
    
    # Simple nearest-neighbor for now (this should be refined with dynamic programming or iterative fit later)
    # We use subdivisions if available, else beats.
    refs = grid.subdivisions if grid.subdivisions else grid.beats
    if not refs:
        return results
        
    ref_times = np.array([r.time for r in refs])
    
    for ev in events:
        idx = np.argmin(np.abs(ref_times - ev.time))
        nearest_ref = refs[idx]
        delta_t = ev.time - nearest_ref.time
        
        # Estimate T_beat (local beat duration)
        # Find surrounding beats
        if grid.beats:
            beat_times = np.array([b.time for b in grid.beats])
            b_idx = np.argmin(np.abs(beat_times - ev.time))
            if b_idx < len(beat_times) - 1:
                t_beat = beat_times[b_idx + 1] - beat_times[b_idx]
            elif b_idx > 0:
                t_beat = beat_times[b_idx] - beat_times[b_idx - 1]
            else:
                t_beat = 0.5 # fallback 120 bpm
        else:
            t_beat = 0.5
            
        phase = delta_t / t_beat if t_beat > 0 else 0.0
        
        results.append({
            "event": ev,
            "ref": nearest_ref,
            "delta_t": delta_t,
            "phase": phase
        })
        
    return results

def compute_swing_ratio(events: List[Event], grid: ReferenceGrid) -> Dict:
    """
    Computes swing ratio for paired subdivisions (e.g., 8th notes).
    r = d1 / d2
    """
    # Group events by their assigned beats
    # For a naive 8th note swing: we need the downbeat (on-beat) and the off-beat event.
    
    # We will need to map events to their assigned beat and subdivision fraction
    # This is a placeholder for the more complex logic that pairs consecutive onsets within a beat.
    
    # Just computing IOI (inter-onset intervals) for now
    times = sorted([e.time for e in events])
    if len(times) < 3:
        return {"median_ratio": 0.5, "ratio_distribution": []}
        
    iois = np.diff(times)
    ratios = []
    for i in range(len(iois) - 1):
        d1 = iois[i]
        d2 = iois[i+1]
        if d1 + d2 > 0:
            ratios.append(d1 / (d1 + d2))
            
    # Assuming alternating long/short
    # A real implementation needs to anchor to the beat grid
    if not ratios:
        return {"median_ratio": 0.5, "ratio_distribution": []}
        
    return {
        "median_ratio": np.median(ratios),
        "mad_ratio": mad(np.array(ratios)),
        "ratio_distribution": ratios
    }

def compute_relational_timing(events_a: List[Event], events_b: List[Event], max_distance: float = 0.1) -> Dict:
    """
    E.g., Bass relative to Kick.
    For each event in A, find the closest event in B within max_distance.
    delta = t_B - t_A
    """
    deltas = []
    times_b = np.array([e.time for e in events_b])
    
    if len(times_b) == 0:
        return {"median_delta": None, "mad_delta": None}
        
    for ea in events_a:
        idx = np.argmin(np.abs(times_b - ea.time))
        closest_b = times_b[idx]
        dist = closest_b - ea.time
        if abs(dist) <= max_distance:
            deltas.append(dist)
            
    if not deltas:
        return {"median_delta": None, "mad_delta": None}
        
    d_arr = np.array(deltas)
    return {
        "median_delta": np.median(d_arr),
        "mad_delta": mad(d_arr),
        "deltas": deltas
    }
