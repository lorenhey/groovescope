# Changelog

[Español](#español) · [English](#english)

---

## Español

### [1.0.0] - 2022-09-16

#### Agregado
- Modelos principales `Performance`, `Track`, `Event` y `Beat`.
- Carga de audio y detección de ataques (backend con `librosa`).
- Carga de archivos MIDI con conversión exacta de ticks a segundos.
- Estadística robusta (mediana y MAD) para microtiming.
- Tiempo relacional entre pistas (por ejemplo, bajo respecto del bombo).
- Cálculo de ratio de swing (`d1 / (d1 + d2)`).
- Generador de grooves sintéticos para validación.
- CLI con los comandos `timing` y `demo`.
- Interfaz gráfica básica en `PySide6`/`pyqtgraph` (Groove Microscope).

---

## English

### [1.0.0] - 2022-09-16

#### Added
- Core `Performance`, `Track`, `Event`, and `Beat` models.
- Audio loading and onset detection (`librosa` backend).
- MIDI loading with accurate tick-to-second conversion.
- Robust statistics (median and MAD) for microtiming.
- Relational timing (e.g., bass relative to kick).
- Swing ratio calculation (`d1 / (d1 + d2)`).
- Synthetic groove generator for validation.
- CLI with `timing` and `demo` commands.
- Basic `PySide6`/`pyqtgraph` GUI (Groove Microscope).
