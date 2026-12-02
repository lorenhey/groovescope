# groovescope

[![Deploy GitHub Pages](https://github.com/lorenhey/groovescope/actions/workflows/deploy.yml/badge.svg)](https://github.com/lorenhey/groovescope/actions/workflows/deploy.yml)
[![CI](https://github.com/lorenhey/groovescope/actions/workflows/ci.yml/badge.svg)](https://github.com/lorenhey/groovescope/actions/workflows/ci.yml)
[![License: CC0-1.0](https://img.shields.io/badge/License-CC0_1.0-lightgrey.svg)](https://creativecommons.org/publicdomain/zero/1.0/)

`groovescope` es una herramienta abierta para medir, visualizar y comparar microtiming, fase normalizada, ratio de swing y tiempo relacional entre instrumentos en interpretaciones musicales.

Versión web interactiva (síntesis Web Audio y motor en JavaScript sin backend): [https://lorenhey.github.io/groovescope/](https://lorenhey.github.io/groovescope/)

> **Principio central:** *Estar fuera del grid no significa estar mal; muchas veces, eso es justamente el groove.*  
> El grid funciona como referencia geométrica temporal, no como juez de calidad ni como metrónomo prescriptivo.

---

## Qué incluye el repositorio

### 1. Instrumento web estático (`index.html`, `css/style.css`, `js/`)
- **Raster temporal multipista (Canvas 2D):** posición nominal y ataque real de bombo, caja, hi-hat y bajo en dos compases de 4/4, con reproducción en tiempo real mediante Web Audio API y silenciado individual por canal (incluyendo claqueta de referencia).
- **Controles de microtiming en vivo:** ajuste interactivo de tempo (BPM), desfase de caja (ms), desfase de bombo (ms) y swing de hi-hat (`% d₁`), con exportación de resultados en JSON y CSV.
- **Tabla de resumen y distribuciones por pista (SVG):** histogramas de desfase respecto al grid de semicorcheas con mediana, MAD, escala equivalente $\sigma_{\text{MAD}}$ y fase normalizada $\phi = \Delta t / T_{\text{beat}}$.
- **Tiempo relacional inter-instrumental:** medición pareada ($\Delta t = t_B - t_A$) entre bajo y bombo, caja y hi-hat, y bombo y hi-hat dentro de una ventana de ±120 ms.
- **Evolución del ratio de swing:** seguimiento par por par de $r = d_1 / (d_1 + d_2)$ en el ciclo.
- **Comparador de tomas A / B:** contraste entre cualquier patrón de referencia del catálogo y el patrón activo (evaluando cada toma sobre su propia cuadrícula en ms y en fase normalizada $\phi$).
- **Sin dependencias externas CDN:** HTML, CSS y JavaScript escritos a mano; cero frameworks y cero bibliotecas remotas.

### 2. Paquete Python, CLI y GUI de escritorio (`groovescope/`)
- Modelos temporales (`Performance`, `Track`, `Event`, `Beat`, `Subdivision`, `ReferenceGrid`) con trazabilidad de origen (`MIDI`, `audio-detected`, `manual`, `imported`).
- Detección de ataques y seguimiento de pulso sobre audio real (WAV, FLAC, AIFF) mediante `librosa`, más carga de archivos MIDI con reconstrucción de mapa de tempo vía `mido`.
- Métricas robustas en `groovescope.core.metrics`: microtiming, fase normalizada, ratio de swing, tiempo relacional y comparación entre tomas.
- Generador de audios sintéticos de verificación (`groovescope.core.synthetic`).
- Interfaz de escritorio en `PySide6` y `pyqtgraph`.

### 3. Patrones sintéticos incluidos en la web (`js/groove-catalog.js`)
- **J Dilla / Questlove — Pocket arrastrado (92 BPM):** caja detrás del pulso (+24.5 ms nominales), bombo adelantado (−6 ms), bajo detrás del bombo y swing entre 58% y 61%.
- **Clyde Stubblefield — Funky Drummer (98 BPM):** bombo cercano al pulso (+1.5 ms), caja contenida (+5.8 ms) con ghost notes y swing ligero (~54:46).
- **John Bonham — When The Levee Breaks (71 BPM):** tempo lento con caja muy retrasada (+28.5 ms) y subdivisión binaria recta (50:50).
- **Hard Bop — Swing ternario acústico (144 BPM):** contrabajo anticipado (−10.5 ms) y subdivisión cercana al tresillo (66.7:33.3).
- **Referencia cuantizada (120 BPM):** desviación nula (0.0 ms) y MAD = 0.0 ms como línea de base.

---

## Definiciones matemáticas

### Desfase temporal y fase normalizada
Para un ataque en $t_i$, su referencia de cuadrícula más cercana $t_{\text{ref}, i}$ y la duración local del pulso $T_{\text{beat}}$:

$$\Delta t_i = t_i - t_{\text{ref}, i}, \qquad \phi_i = \frac{\Delta t_i}{T_{\text{beat}}}$$

### Estimadores robustos (mediana y MAD)
Frente a redobles, *flams*, notas fantasma o distribuciones bimodales, se emplea la mediana y la desviación absoluta mediana (MAD):

$$\text{MAD} = \text{mediana}\big( |\Delta t_i - \text{mediana}(\Delta t)| \big), \qquad \sigma_{\text{MAD}} = 1.4826 \times \text{MAD}$$

### Ratio de swing
Para dos intervalos entre ataques consecutivos (IOI) $d_1$ y $d_2$ que componen un pulso:

$$r = \frac{d_1}{d_1 + d_2}$$

### Tiempo relacional inter-instrumental
Para un ataque $t_A$ de la pista $A$ y el ataque más próximo $t_B$ de la pista $B$:

$$\Delta t_{B \to A} = t_B - t_A$$

---

## Uso local (Python, CLI y GUI)

### Instalación
```bash
git clone https://github.com/lorenhey/groovescope.git
cd groovescope
uv sync
```

### Pruebas unitarias
```bash
uv run pytest tests/
```

### Comandos CLI
```bash
# Generar audios sintéticos de prueba en demo_audio/
uv run groovescope demo

# Analizar microtiming en un archivo de audio
uv run groovescope timing demo_audio/demo_laidback_snare.wav

# Abrir la interfaz gráfica de escritorio (PySide6 + pyqtgraph)
uv run groovescope gui
```

---

## Dominio público y licencias

- **Obra original del repositorio (CC0 1.0 Universal):** todo el código fuente propio en Python, HTML, CSS y JavaScript, los patrones numéricos sintéticos, los tests y la documentación de este repositorio se dedican al **dominio público** mediante [CC0 1.0 Universal (Public Domain Dedication)](https://creativecommons.org/publicdomain/zero/1.0/). El texto legal íntegro figura en [`LICENSE`](LICENSE).
- **Dependencias externas:** los paquetes de terceros instalados a través de `uv`/`pip` (como `numpy`, `scipy`, `pandas`, `librosa`, `soundfile`, `mido`, `PySide6`, `pyqtgraph`, `matplotlib`, `click` y `pytest`) no forman parte de la dedicación CC0 y conservan sus licencias originales.
