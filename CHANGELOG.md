# Changelog

## [1.0.0] - 2026-09-16

### Added
- Core `Performance`, `Track`, `Event`, `Beat` models.
- Audio loading and onset detection (Librosa backend).
- MIDI loading with correct tick-to-second conversion.
- Robust statistics (Median/MAD) for microtiming.
- Relational timing (e.g., bass relative to kick).
- Swing ratio calculation.
- Synthetic groove generator for validation.
- CLI with `timing` and `demo` commands.
- Basic PySide6/pyqtgraph GUI (Groove Microscope).
