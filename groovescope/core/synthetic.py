"""Generador de patrones de audio sintéticos con desfases conocidos para pruebas. / Synthetic audio groove generator with known offsets for validation."""

import numpy as np
import soundfile as sf
import os
from typing import Dict, Any

def generate_click(duration_sec: float, sr: int, freq: float = 1000.0) -> np.ndarray:
    t = np.arange(int(duration_sec * sr)) / sr
    envelope = np.exp(-t * 20) # exponential decay
    click = np.sin(2 * np.pi * freq * t) * envelope
    return click

def generate_synthetic_groove(
    bpm: float = 100.0,
    snare_lag_ms: float = 20.0,
    duration_beats: int = 16,
    sr: int = 44100
) -> np.ndarray:
    """
    Genera un bucle sintético de batería (bombo en 1 y 3; caja en 2 y 4 desplazada snare_lag_ms). /
    Generates a synthetic drum loop (kick on 1 and 3; snare on 2 and 4 shifted by snare_lag_ms).
    """
    beat_sec = 60.0 / bpm
    total_sec = duration_beats * beat_sec
    
    y = np.zeros(int(total_sec * sr))
    
    kick_click = generate_click(0.1, sr, freq=150.0)
    snare_click = generate_click(0.1, sr, freq=800.0)
    
    for b in range(duration_beats):
        beat_time = b * beat_sec
        is_kick = b % 2 == 0
        
        if is_kick:
            t_start = beat_time
            idx = int(t_start * sr)
            end_idx = min(idx + len(kick_click), len(y))
            y[idx:end_idx] += kick_click[:end_idx-idx]
        else:
            t_start = beat_time + (snare_lag_ms / 1000.0)
            idx = int(t_start * sr)
            if idx < len(y):
                end_idx = min(idx + len(snare_click), len(y))
                y[idx:end_idx] += snare_click[:end_idx-idx]
                
    # Normalize
    max_val = np.max(np.abs(y))
    if max_val > 0:
        y = y / max_val * 0.8
        
    return y

def create_demo_files(output_dir: str):
    os.makedirs(output_dir, exist_ok=True)
    sr = 44100
    
    # Demo 1: Laid-back snare (+20ms)
    y_laidback = generate_synthetic_groove(bpm=105, snare_lag_ms=20.0, sr=sr)
    sf.write(os.path.join(output_dir, "demo_laidback_snare.wav"), y_laidback, sr)
    
    # Demo 2: Forward snare (-10ms)
    y_forward = generate_synthetic_groove(bpm=105, snare_lag_ms=-10.0, sr=sr)
    sf.write(os.path.join(output_dir, "demo_forward_snare.wav"), y_forward, sr)
