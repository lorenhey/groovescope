# groovescope

[Español](#español) · [English](#english)

---

## Español

Herramienta en Python para medir microtiming, swing ratio y desfase temporal entre pistas en archivos de audio y MIDI.

### Alcance

- Carga de audio (`WAV`, `FLAC`, `AIFF`) con detección de ataques y seguimiento de pulso mediante `librosa`.
- Carga de archivos MIDI con conversión de ticks a segundos y lectura del mapa de tempo mediante `mido`.
- Cálculo de desviación temporal (`delta_t`), fase normalizada respecto al pulso local (`phase`), mediana y MAD (`groovescope/core/metrics.py`).
- Cálculo de swing ratio (`d1 / (d1 + d2)`), desfase relativo entre dos pistas y comparación entre dos tomas.
- Generador de archivos de audio sintéticos con desfases conocidos para pruebas (`groovescope/core/synthetic.py`).
- Interfaz de línea de comandos (`click`), visor de escritorio básico (`PySide6` y `pyqtgraph`) e interfaz web estática sin servidor (`index.html`, `css/`, `js/`).

### Instalación

Requiere Python 3.10 o superior y `uv`.

```bash
git clone https://github.com/lorenhey/groovescope.git
cd groovescope
uv sync
```

### Uso

```bash
# Generar archivos WAV sintéticos de prueba en demo_audio/
uv run groovescope demo

# Analizar microtiming en un archivo de audio
uv run groovescope timing demo_audio/demo_laidback_snare.wav

# Abrir la interfaz de escritorio
uv run groovescope gui
```

### Tests

```bash
uv run pytest tests/
```

### Estructura

- `groovescope/core/`: modelos de datos, carga de audio y MIDI, métricas y generación sintética.
- `groovescope/cli.py`: comandos CLI (`demo`, `timing`, `gui`).
- `groovescope/gui/`: aplicación de escritorio con `PySide6` y `pyqtgraph`.
- `index.html`, `css/`, `js/`: interfaz web estática, síntesis Web Audio y estimadores en JavaScript sin servidor.
- `tests/`: pruebas unitarias con `pytest`.

### Licencia

El código propio y la documentación del repositorio están en dominio público bajo [CC0 1.0 Universal](LICENSE). Las dependencias de terceros instaladas mediante `uv`/`pip` conservan sus licencias originales.

---

## English

Python tool for measuring microtiming, swing ratio, and inter-track timing in audio and MIDI files.

### Scope

- Audio loading (`WAV`, `FLAC`, `AIFF`) with onset detection and beat tracking via `librosa`.
- MIDI file loading with tick-to-second conversion and tempo map reading via `mido`.
- Computation of timing offset (`delta_t`), beat-normalized phase (`phase`), median, and MAD (`groovescope/core/metrics.py`).
- Swing ratio calculation (`d1 / (d1 + d2)`), inter-track relational timing, and comparison between two takes.
- Synthetic audio generator with known timing offsets for testing (`groovescope/core/synthetic.py`).
- Command-line interface (`click`), basic desktop viewer (`PySide6` and `pyqtgraph`), and serverless static web interface (`index.html`, `css/`, `js/`).

### Installation

Requires Python 3.10 or higher and `uv`.

```bash
git clone https://github.com/lorenhey/groovescope.git
cd groovescope
uv sync
```

### Usage

```bash
# Generate synthetic test WAV files in demo_audio/
uv run groovescope demo

# Analyze microtiming on an audio file
uv run groovescope timing demo_audio/demo_laidback_snare.wav

# Launch the desktop interface
uv run groovescope gui
```

### Tests

```bash
uv run pytest tests/
```

### Structure

- `groovescope/core/`: data models, audio and MIDI loaders, metrics, and synthetic generation.
- `groovescope/cli.py`: CLI commands (`demo`, `timing`, `gui`).
- `groovescope/gui/`: desktop application built with `PySide6` and `pyqtgraph`.
- `index.html`, `css/`, `js/`: static web interface, Web Audio synthesis, and serverless JavaScript estimators.
- `tests/`: unit tests with `pytest`.

### License

Original source code and documentation in this repository are dedicated to the public domain under [CC0 1.0 Universal](LICENSE). Third-party dependencies installed via `uv`/`pip` retain their original licenses.
