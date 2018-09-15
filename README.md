# Groovescope

**`groovescope` es un microscopio temporal para interpretaciones musicales**: detecta beats y eventos, mide cómo cada parte se sitúa alrededor del pulso y permite visualizar swing, microtiming, relaciones entre instrumentos y variación entre tomas.

No es un metrónomo, no es un DAW, no es un detector de BPM para DJs. Es una herramienta analítica diseñada para entender que **estar fuera del grid no significa estar mal; muchas veces, eso es justamente el groove.**

## Ejemplo de uso rápido

```bash
groovescope timing groove.wav
```

Salida esperada:
```text
Tempo
96.8 BPM median

Snare
+18.1 ms median behind local beat

Kick
+2.3 ms

Eighth-note swing
57:43

Bass relative to kick
+10.4 ms
```

## Características principales

- **Separación Tempo/Microtiming**: Acelerandos y rubatos no se confunden con errores de timing.
- **Relational Timing**: Mide el bajo respecto al bombo, no sólo respecto al grid.
- **Groove Microscope**: GUI basada en PySide6 para visualizar milisegundos.
- **Microtiming Estadístico Robusto**: Usa Mediana y MAD, sin asumir distribuciones normales o borrar variabilidad deliberada (como flams o bimodalidad).
- **Múltiples Referencias**: Compara contra un grid metronómico o contra el beat local de la banda.
- **Swing Ratio over Time**: No asumas que todo swing es 2:1 (triplet). Observá cómo evoluciona en la grabación.
- **Performance Diff**: Compara dos tomas (`Take A` vs `Take B`) de manera objetiva.
- **Offline & Private**: Procesamiento 100% local en tu máquina. Ningún audio sale al mundo.

## Instalación

```bash
uv pip install -e .
```

## Uso de la Interfaz Gráfica

```bash
groovescope gui
```

## Uso desde Python

```python
from groovescope.core.models import Performance
from groovescope.core.audio import load_audio, LibrosaOnsetDetector

y, sr = load_audio("track.wav")
detector = LibrosaOnsetDetector()
onsets = detector.detect_onsets(y, sr)
```
