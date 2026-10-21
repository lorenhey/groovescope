# Groovescope (v2.0.0)

[![Deploy GitHub Pages](https://github.com/lorenhey/groovescope/actions/workflows/deploy.yml/badge.svg)](https://github.com/lorenhey/groovescope/actions/workflows/deploy.yml)
[![Tests Passing](https://img.shields.io/badge/tests-5%2F5%20passed%20(100%25)-00e676.svg)](https://github.com/lorenhey/groovescope)
[![Python 3.10+](https://img.shields.io/badge/python-3.10+-blue.svg)](https://www.python.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Interactive App](https://img.shields.io/badge/Live%20Workbench-GitHub%20Pages-00e5ff.svg)](https://lorenhey.github.io/groovescope/)

**`groovescope` es un microscopio temporal para interpretaciones musicales y producción:** mide, visualiza y audita microtiming en milisegundos, relaciones temporales inter-instrumentales, ratios dinámicos de swing y variabilidad entre tomas.

Disponible en vivo en el navegador (100% Client-Side con síntesis Web Audio): **[https://lorenhey.github.io/groovescope/](https://lorenhey.github.io/groovescope/)**

> **Axioma Fundamental:** *Estar fuera del grid no significa estar mal; muchas veces, eso es justamente el groove.*  
> No es un metrónomo, no es un DAW, no es un detector de BPM para DJs. Es una herramienta metrológica diseñada para entender la física y la estética del pulso humano.

---

## 🥁 Características Principales (v2.0.0)

1. **Workbench Web Interactivo (Zero Backend & Web Audio Synth):**
   - **Pista Temporal Multi-Pista en Canvas 2D:** Visualización simultánea de Bombo, Caja, Hi-Hat y Bajo respecto a la cuadrícula metronómica y al pulso local, con playhead en tiempo real.
   - **Síntesis y Reproducción de Audio en el Navegador:** Escuchá el efecto de un retardo de caja (*laid-back snare*) de $+25\ \text{ms}$, el empuje de un contrabajo o la respiración de un swing alterando sliders en tiempo real.
   - **Distribuciones de Densidad en SVG:** Histogramas y curvas de dispersión por instrumento con cálculo de Mediana y $\text{MAD}$.
   - **Evolución del Swing Ratio ($d_1 / (d_1 + d_2)$):** Seguimiento compás por compás de la elasticidad de la subdivisión.
   - **Comparador de Desempeño (Performance Diff):** Análisis cuantitativo de Toma A vs. Toma B o Toma Humana vs. Cuadrícula Robótica.
   - **Consola CLI Integrada:** Emulador de terminal con comandos `help`, `presets`, `load`, `play`, `stop`, `timing`, `swing`, `relational`, `diff`, `summary` y `report`.

2. **Rigor Estadístico y Metrológico:**
   - **Separación Tempo / Microtiming:** Los acelerandos, retardandos y rubatos no se confunden con errores de sincronización.
   - **Estadística Robusta no Paramétrica:** Empleo estricto de Mediana y Desviación Absoluta Mediana ($\text{MAD}$), resistente a *flams*, notas fantasma y distribuciones bimodales.
   - **Relational Timing:** Mide el bajo respecto al bombo ($\Delta t_{B \to K}$), o la caja respecto al hi-hat, en lugar de comparar únicamente contra un reloj abstracto.

3. **Catálogo de Presets Rítmicos Incluidos:**
   - **J Dilla / Questlove "Drunken" Pocket (92 BPM):** Backbeat arrastrado ($+24\ \text{ms}$), bombo adelantado ($-6\ \text{ms}$) y swing fluctuante (58:42 a 62:38).
   - **Clyde Stubblefield "Funky Drummer" (98 BPM):** Precisión funky legendaria con ghost notes y swing al 54:46.
   - **John Bonham "When The Levee Breaks" Drag (71 BPM):** Caja con retraso masivo ($+28.5\ \text{ms}$) y golpe pesado recto sin swing.
   - **Classic Hard Bop Jazz Swing (144 BPM):** Tresillo exacto (66:34) con contrabajo caminando hacia adelante ($-10.5\ \text{ms}$).
   - **Caja de Ritmos Cuantizada (Robot 120 BPM):** Línea de base rígida con desviación nula ($0.0\ \text{ms}$) y $\text{MAD} = 0.0\ \text{ms}$.

---

## 📐 Formulaciones Matemáticas

### 1. Desfase Temporal ($\Delta t$) y Fase ($\phi$)
Para un evento musical en $t_i$ y su referencia más cercana $t_{\text{ref}, i}$ con duración de pulso $T_{\text{beat}}$:

$$\Delta t_i = t_i - t_{\text{ref}, i}$$

$$\phi_i = \frac{\Delta t_i}{T_{\text{beat}}}$$

### 2. Mediana y Desviación Absoluta Mediana (MAD)
La media aritmética convencional y la desviación estándar ($\sigma$) se degradan drásticamente frente a ataques dobles o notas fantasma. Usamos estimadores robustos:

$$\text{MAD} = \text{mediana}\Big( \big| \Delta t_i - \text{mediana}(\Delta t) \big| \Big)$$

$$\sigma_{\text{MAD}} = 1.4826 \times \text{MAD}$$

### 3. Ratio de Swing (Inter-Onset Intervals)
Dadas dos subdivisiones consecutivas con intervalos de duración $d_1$ y $d_2$:

$$r = \frac{d_1}{d_1 + d_2}$$

- $r = 0.50$ (50:50): Binario recto (*Straight*).
- $r = 0.54 - 0.57$: Swing sutil de funk (*In-the-Pocket*).
- $r = 0.58 - 0.62$: Swing arrastrado (*Dilla Feel*).
- $r = 0.667$ (66:34): Tresillo estricto (*Jazz Triplet Swing*).

### 4. Tiempo Relacional Inter-Instrumental
Para eventos de la pista $A$ (ej. Bombo) y eventos de la pista $B$ (ej. Bajo):

$$\Delta t_{B \to A} = t_B - t_A$$

---

## 🚀 Inicio Rápido (Python Core & CLI)

### Instalación
```bash
git clone https://github.com/lorenhey/groovescope.git
cd groovescope
uv sync
```

### Ejecutar Batería de Tests Unitarios
```bash
uv run pytest
```
Salida:
```text
tests/test_metrics.py::test_laid_back_snare_synthetic PASSED
tests/test_metrics.py::test_relational_timing PASSED
tests/test_performance_diff.py::test_compare_performances_loose_vs_tight PASSED
tests/test_swing.py::test_straight_eighths_swing PASSED
tests/test_swing.py::test_mad_empty_and_constant PASSED
============================== 5 passed in 0.45s ==============================
```

### Analizar una Pista de Audio desde la Terminal
```bash
uv run groovescope timing /ruta/a/mi_pista.wav
```

### Generar Demos Sintéticas
```bash
uv run groovescope demo
```

---

## 📜 Licencia

Distribuido bajo la licencia MIT. Consultá `LICENSE` para más información. Desarrollado por **Loren Hey** para musicología computacional, metrología de audio y producción musical avanzada.
