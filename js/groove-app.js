/**
 * groove-app.js - Application controller for the groovescope browser instrument.
 * Wires presets, Web Audio synthesis, live microtiming sliders, Canvas/SVG plates,
 * relational timing tables, A/B take comparison, offline ES/EN i18n, and JSON/CSV export.
 *
 * Public Domain — CC0 1.0 Universal (see LICENSE).
 */

(function (window) {
  'use strict';

  const I18N = {
    es: {
      'page.title': 'groovescope — Microtiming, swing y relaciones temporales',
      'nav.aria': 'Índice del documento',
      'lang.label': 'Idioma',
      'theme.label': 'Tema',
      'theme.system': 'Sistema',
      'theme.dark': 'Oscuro',
      'theme.light': 'Claro',
      'nav.s1': 'Raster y controles',
      'nav.s2': 'Distribuciones y tiempo relacional',
      'nav.s3': 'Ratio de swing',
      'nav.s4': 'Comparación A / B',
      'nav.s5': 'Definiciones y CLI Python',
      'links.github': 'Código en GitHub',
      'links.license': 'Licencia (CC0 1.0)',
      'header.subtitle': 'Instrumento de medición y estudio de microtiming, fase normalizada, swing y organización temporal en interpretaciones musicales.',
      'header.epigraph': 'Estar fuera del grid no significa estar mal; muchas veces, eso es justamente el groove. El grid actúa como referencia geométrica temporal, no como juez.',
      'header.meta': 'Esta página ejecuta el motor sintético Web Audio y los estimadores en JavaScript sin servidor. El análisis de archivos reales (WAV, FLAC, AIFF, MIDI) corre localmente mediante la CLI y la interfaz de escritorio en Python incluidas en el <a href="https://github.com/lorenhey/groovescope" target="_blank" rel="noopener noreferrer">repositorio</a>.',
      's1.title': '1. Microscopio temporal (raster multipista y síntesis)',
      's1.lead': 'Seleccioná un patrón de referencia, escuchá el ciclo mediante Web Audio y desplazá el microtiming de caja, bombo o swing de hi-hat para observar el efecto directo en milisegundos y en fracción de pulso (<var>φ</var>).',
      's1.patternLegend': 'Patrón de estudio y reproducción',
      's1.presetLabel': 'Patrón rítmico sintético',
      's1.play': 'Reproducir',
      's1.stop': 'Detener',
      's1.reset': 'Restablecer',
      's1.muteAria': 'Silenciar canales de síntesis',
      's1.muteKick': 'Silenciar bombo',
      's1.muteSnare': 'Silenciar caja',
      's1.muteHihat': 'Silenciar hi-hat',
      's1.muteBass': 'Silenciar bajo',
      's1.muteClick': 'Silenciar claqueta',
      's1.liveLegend': 'Ajustes de microtiming en vivo',
      's1.tempo': 'Tempo local',
      's1.snareOffset': 'Desfase de caja (snare)',
      's1.kickOffset': 'Desfase de bombo (kick)',
      's1.swing': 'Swing de hi-hat (fracción d₁)',
      's1.exportJson': 'Exportar resumen JSON',
      's1.exportCsv': 'Exportar eventos CSV',
      's1.rasterAria': 'Raster temporal multipista de eventos frente a la cuadrícula',
      's1.fig1Caption': 'Figura 1. Posición nominal (marca vertical corta) y ataque real por pista en dos compases de 4/4.',
      's1.legendAhead': 'Anticipado (< −3 ms)',
      's1.legendPocket': 'Sobre el pulso (±3 ms)',
      's1.legendBehind': 'Retrasado (> +3 ms)',
      's1.legendPlayhead': 'Cursor de reproducción',
      's1.summaryTitle': 'Resumen cuantitativo por pista',
      'tbl.track': 'Pista',
      'tbl.medianDt': 'Mediana Δt (ms)',
      'tbl.medianPhase': 'Fase mediana (φ)',
      'tbl.placement': 'Posición respecto al grid',
      's1.tableNote': 'Referencia geométrica: cuadrícula binaria recta de semicorcheas (1/16) al tempo local. Cuando una pista tiene swing (por ejemplo el hi-hat al 59%), las corcheas débiles caen desplazadas respecto a la cuadrícula recta y elevan la MAD contra ese grid; el análisis de swing (sección 3) separa esa asimetría sistemática de la variabilidad aleatoria.',
      's2.title': '2. Distribuciones de microtiming y tiempo relacional',
      's2.lead1': 'Histogramas de desfase respecto a la cuadrícula de referencia por instrumento (línea vertical punteada en 0 ms, banda sombreada en mediana ± MAD) seguidos por las diferencias entre pares de instrumentos que atacan juntos.',
      's2.relTitle': 'Tiempo relacional inter-instrumental (Δt = t<sub>B</sub> − t<sub>A</sub>)',
      's2.lead2': 'El ajuste de una sección rítmica depende tanto de la relación entre instrumentos (por ejemplo, el bajo respecto del bombo o la caja respecto del platillo) como de su distancia al pulso abstracto. Se emparejan eventos dentro de una ventana máxima de ±120 ms.',
      's3.title': '3. Ratio de swing y elasticidad temporal',
      's3.lead': 'En interpretaciones humanas el swing rara vez coincide con el tresillo exacto (2:1, o 66.7%). Cambia según tempo, estilo, fraseo y capa instrumental.',
      's3.thRange': 'Rango de ratio r',
      's3.thProp': 'Proporción d₁ : d₂',
      's3.thRef': 'Referencia estilística habitual (descriptiva)',
      's3.r1': 'Subdivisión binaria recta (straight).',
      's3.r2': 'Swing ligero de semicorcheas o pocket funk.',
      's3.r3': 'Swing intermedio / feel arrastrado (neo-soul, hip-hop).',
      's3.r4': 'Proporción ternaria equivalente a tresillo.',
      's3.r5': 'Shuffle acentuado o figura con puntillo.',
      's4.title': '4. Comparación entre tomas (A / B)',
      's4.lead': 'Contrasta el patrón activo (Toma B, incluyendo tus ajustes de sliders) frente a cualquier otro patrón del catálogo (Toma A). Al expresar el desplazamiento tanto en milisegundos como en fase normalizada (<var>φ</var>), se pueden comparar tomas grabadas a distintos tempos sin distorsión de escala.',
      's4.legend': 'Selección de contraste',
      's4.refLabel': 'Toma A (Referencia)',
      's4.trackLabel': 'Pista a comparar',
      'track.snare': 'Caja (Snare)',
      'track.kick': 'Bombo (Kick)',
      'track.hihat': 'Hi-Hat',
      'track.bass': 'Bajo (Bass)',
      'track.all': 'Todas las pistas combinadas',
      's5.title': '5. Definiciones matemáticas y uso desde Python / CLI',
      's5.lead': 'Definiciones implementadas de forma coherente tanto en el paquete Python (<code>groovescope.core.metrics</code>) como en el motor del navegador (<code>js/groove-engine.js</code>).',
      's5.dt1': 'Desfase temporal y fase normalizada',
      's5.dd1': 'Para un ataque detectado u observado en <var>t<sub>i</sub></var>, su referencia de cuadrícula más cercana <var>t</var><sub>ref,<var>i</var></sub> y la duración local del pulso <var>T</var><sub>beat</sub>:<span class="eq-line">Δ<var>t<sub>i</sub></var> = <var>t<sub>i</sub></var> − <var>t</var><sub>ref,<var>i</var></sub>&nbsp;&nbsp;&nbsp;y&nbsp;&nbsp;&nbsp;<var>φ<sub>i</sub></var> = <span class="frac"><span>Δ<var>t<sub>i</sub></var></span><span><var>T</var><sub>beat</sub></span></span></span>Un signo positivo (Δ<var>t</var> &gt; 0) indica un ataque posterior a la referencia (<em>behind / laid-back</em>); un signo negativo (Δ<var>t</var> &lt; 0) indica un ataque anterior (<em>ahead / push</em>). La fase <var>φ</var> permite comparar 20 ms a 60 BPM (<var>φ</var> = +0.020) con 20 ms a 150 BPM (<var>φ</var> = +0.050).',
      's5.dt2': 'Estadística robusta: mediana y MAD',
      's5.dd2': 'La media y la desviación estándar se alteran ante redobles, <em>flams</em>, notas fantasma o distribuciones bimodales. Se emplea la mediana y la desviación absoluta mediana (MAD):<span class="eq-line">MAD = mediana(|Δ<var>t<sub>i</sub></var> − mediana(Δ<var>t</var>)|)&nbsp;&nbsp;&nbsp;y&nbsp;&nbsp;&nbsp;<var>σ</var><sub>MAD</sub> = 1.4826 × MAD</span>',
      's5.dt3': 'Ratio de swing',
      's5.dd3': 'Para dos intervalos entre ataques consecutivos (IOI) <var>d</var><sub>1</sub> y <var>d</var><sub>2</sub> que conforman un pulso:<span class="eq-line"><var>r</var> = <span class="frac"><span><var>d</var><sub>1</sub></span><span><var>d</var><sub>1</sub> + <var>d</var><sub>2</sub></span></span></span>',
      's5.dt4': 'Tiempo relacional inter-instrumental',
      's5.dd4': 'Para cada ataque <var>t</var><sub>A</sub> de la pista A y el ataque más próximo <var>t</var><sub>B</sub> de la pista B dentro de una ventana de coincidencia:<span class="eq-line">Δ<var>t</var><sub>B→A</sub> = <var>t</var><sub>B</sub> − <var>t</var><sub>A</sub></span>',
      's5.cliTitle': 'Uso local con audio real y MIDI (paquete Python)',
      's5.cliLead': 'Para analizar grabaciones reales (WAV, FLAC, AIFF o MIDI), generar pistas sintéticas de control o abrir la interfaz de escritorio en PySide6/pyqtgraph, ejecutá desde una copia del repositorio:',
      's5.cliCode': 'git clone https://github.com/lorenhey/groovescope.git\ncd groovescope\nuv sync\n\n# Generar audios sintéticos de verificación (+20 ms y -10 ms)\nuv run groovescope demo\n\n# Medir microtiming sobre un archivo de audio\nuv run groovescope timing demo_audio/demo_laidback_snare.wav\n\n# Abrir interfaz de escritorio (PySide6 + pyqtgraph)\nuv run groovescope gui\n\n# Correr la batería de pruebas\nuv run pytest tests/',
      'footer.p1': '<strong>groovescope</strong> — Código fuente, textos, pruebas e interfaz web de autoría propia dedicados al dominio público bajo <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener noreferrer"><strong>CC0 1.0 Universal (Public Domain Dedication)</strong></a>. Texto legal íntegro en <a href="LICENSE"><code>LICENSE</code></a>.',
      'footer.p2': 'Las dependencias externas de Python instaladas mediante <code>uv</code>/<code>pip</code> (como NumPy, SciPy, librosa, soundfile, mido, PySide6, pyqtgraph, matplotlib y Click) conservan sus licencias originales. Autor del repositorio: <a href="https://github.com/lorenhey" target="_blank" rel="noopener noreferrer">lorenhey</a>.'
    },
    en: {
      'page.title': 'groovescope — Microtiming, swing, and temporal relations',
      'nav.aria': 'Document index',
      'lang.label': 'Language',
      'theme.label': 'Theme',
      'theme.system': 'System',
      'theme.dark': 'Dark',
      'theme.light': 'Light',
      'nav.s1': 'Raster & controls',
      'nav.s2': 'Distributions & relational timing',
      'nav.s3': 'Swing ratio',
      'nav.s4': 'A / B comparison',
      'nav.s5': 'Definitions & Python CLI',
      'links.github': 'GitHub repository',
      'links.license': 'License (CC0 1.0)',
      'header.subtitle': 'Instrument for measuring and studying microtiming, normalized phase, swing, and temporal organization in musical performances.',
      'header.epigraph': 'Being off the grid does not mean being wrong; often, that is precisely the groove. The grid acts as a temporal geometric reference, not as a judge.',
      'header.meta': 'This page runs the Web Audio synthesis engine and estimators in serverless JavaScript. Analysis of real files (WAV, FLAC, AIFF, MIDI) runs locally via the Python CLI and desktop interface included in the <a href="https://github.com/lorenhey/groovescope" target="_blank" rel="noopener noreferrer">repository</a>.',
      's1.title': '1. Temporal microscope (multi-track raster and synthesis)',
      's1.lead': 'Select a reference pattern, listen to the loop via Web Audio, and shift snare, kick, or hi-hat swing microtiming to observe the direct effect in milliseconds and beat fraction (<var>φ</var>).',
      's1.patternLegend': 'Study pattern & playback',
      's1.presetLabel': 'Synthetic rhythmic pattern',
      's1.play': 'Play',
      's1.stop': 'Stop',
      's1.reset': 'Reset',
      's1.muteAria': 'Mute synthesis channels',
      's1.muteKick': 'Mute kick',
      's1.muteSnare': 'Mute snare',
      's1.muteHihat': 'Mute hi-hat',
      's1.muteBass': 'Mute bass',
      's1.muteClick': 'Mute click',
      's1.liveLegend': 'Live microtiming controls',
      's1.tempo': 'Local tempo',
      's1.snareOffset': 'Snare offset',
      's1.kickOffset': 'Kick offset',
      's1.swing': 'Hi-hat swing (d₁ fraction)',
      's1.exportJson': 'Export JSON summary',
      's1.exportCsv': 'Export CSV events',
      's1.rasterAria': 'Multi-track temporal raster of events against the grid',
      's1.fig1Caption': 'Figure 1. Nominal grid position (short vertical tick) and actual onset per track across two 4/4 bars.',
      's1.legendAhead': 'Ahead (< −3 ms)',
      's1.legendPocket': 'On beat (±3 ms)',
      's1.legendBehind': 'Behind (> +3 ms)',
      's1.legendPlayhead': 'Playhead',
      's1.summaryTitle': 'Quantitative summary by track',
      'tbl.track': 'Track',
      'tbl.medianDt': 'Median Δt (ms)',
      'tbl.medianPhase': 'Median phase (φ)',
      'tbl.placement': 'Grid placement',
      's1.tableNote': 'Geometric reference: straight binary 16th-note (1/16) grid at the local tempo. When a track is swung (for example, hi-hat at 59%), off-beat eighths fall shifted relative to the straight grid and raise MAD against that grid; swing analysis (section 3) separates that systematic asymmetry from random variability.',
      's2.title': '2. Microtiming distributions and relational timing',
      's2.lead1': 'Offset histograms relative to the reference grid per instrument (dashed vertical line at 0 ms, shaded band at median ± MAD), followed by timing differences between co-occurring instrument pairs.',
      's2.relTitle': 'Inter-instrumental relational timing (Δt = t<sub>B</sub> − t<sub>A</sub>)',
      's2.lead2': 'The tightness of a rhythm section depends as much on the relationship between instruments (e.g., bass relative to kick or snare relative to hi-hat) as on their distance to an abstract pulse. Events are paired within a maximum window of ±120 ms.',
      's3.title': '3. Swing ratio and temporal elasticity',
      's3.lead': 'In human performances, swing rarely coincides with an exact triplet (2:1, or 66.7%). It varies with tempo, style, phrasing, and instrumental layer.',
      's3.thRange': 'Ratio range r',
      's3.thProp': 'Proportion d₁ : d₂',
      's3.thRef': 'Common stylistic reference (descriptive)',
      's3.r1': 'Straight binary subdivision.',
      's3.r2': 'Light 16th-note swing or funk pocket.',
      's3.r3': 'Medium swing / laid-back feel (neo-soul, hip-hop).',
      's3.r4': 'Ternary proportion equivalent to a triplet.',
      's3.r5': 'Heavy shuffle or dotted-note figure.',
      's4.title': '4. Take comparison (A / B)',
      's4.lead': 'Compares the active pattern (Take B, including your slider adjustments) against any other pattern in the catalog (Take A). Expressing the offset in both milliseconds and normalized phase (<var>φ</var>) allows comparing takes recorded at different tempos without scale distortion.',
      's4.legend': 'Comparison setup',
      's4.refLabel': 'Take A (Reference)',
      's4.trackLabel': 'Track to compare',
      'track.snare': 'Snare',
      'track.kick': 'Kick',
      'track.hihat': 'Hi-Hat',
      'track.bass': 'Bass',
      'track.all': 'All tracks combined',
      's5.title': '5. Mathematical definitions and Python / CLI usage',
      's5.lead': 'Definitions consistently implemented in both the Python package (<code>groovescope.core.metrics</code>) and the browser engine (<code>js/groove-engine.js</code>).',
      's5.dt1': 'Timing offset and normalized phase',
      's5.dd1': 'For a detected or observed onset at <var>t<sub>i</sub></var>, its nearest grid reference <var>t</var><sub>ref,<var>i</var></sub>, and the local beat duration <var>T</var><sub>beat</sub>:<span class="eq-line">Δ<var>t<sub>i</sub></var> = <var>t<sub>i</sub></var> − <var>t</var><sub>ref,<var>i</var></sub>&nbsp;&nbsp;&nbsp;and&nbsp;&nbsp;&nbsp;<var>φ<sub>i</sub></var> = <span class="frac"><span>Δ<var>t<sub>i</sub></var></span><span><var>T</var><sub>beat</sub></span></span></span>A positive sign (Δ<var>t</var> &gt; 0) indicates an onset after the reference (<em>behind / laid-back</em>); a negative sign (Δ<var>t</var> &lt; 0) indicates an early onset (<em>ahead / push</em>). Phase <var>φ</var> lets you compare 20 ms at 60 BPM (<var>φ</var> = +0.020) against 20 ms at 150 BPM (<var>φ</var> = +0.050).',
      's5.dt2': 'Robust statistics: median and MAD',
      's5.dd2': 'The mean and standard deviation are distorted by rolls, <em>flams</em>, ghost notes, or bimodal distributions. Instead, median and median absolute deviation (MAD) are used:<span class="eq-line">MAD = median(|Δ<var>t<sub>i</sub></var> − median(Δ<var>t</var>)|)&nbsp;&nbsp;&nbsp;and&nbsp;&nbsp;&nbsp;<var>σ</var><sub>MAD</sub> = 1.4826 × MAD</span>',
      's5.dt3': 'Swing ratio',
      's5.dd3': 'For two consecutive inter-onset intervals (IOIs) <var>d</var><sub>1</sub> and <var>d</var><sub>2</sub> spanning a beat:<span class="eq-line"><var>r</var> = <span class="frac"><span><var>d</var><sub>1</sub></span><span><var>d</var><sub>1</sub> + <var>d</var><sub>2</sub></span></span></span>',
      's5.dt4': 'Inter-instrumental relational timing',
      's5.dd4': 'For each onset <var>t</var><sub>A</sub> in track A and the nearest onset <var>t</var><sub>B</sub> in track B within a matching window:<span class="eq-line">Δ<var>t</var><sub>B→A</sub> = <var>t</var><sub>B</sub> − <var>t</var><sub>A</sub></span>',
      's5.cliTitle': 'Local usage with real audio and MIDI (Python package)',
      's5.cliLead': 'To analyze real recordings (WAV, FLAC, AIFF, or MIDI), generate synthetic control tracks, or launch the PySide6/pyqtgraph desktop GUI, run from a clone of the repository:',
      's5.cliCode': 'git clone https://github.com/lorenhey/groovescope.git\ncd groovescope\nuv sync\n\n# Generate synthetic verification WAV files (+20 ms and -10 ms)\nuv run groovescope demo\n\n# Measure microtiming on an audio file\nuv run groovescope timing demo_audio/demo_laidback_snare.wav\n\n# Launch the desktop interface (PySide6 + pyqtgraph)\nuv run groovescope gui\n\n# Run the test suite\nuv run pytest tests/',
      'footer.p1': '<strong>groovescope</strong> — Original source code, text, tests, and web interface dedicated to the public domain under <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener noreferrer"><strong>CC0 1.0 Universal (Public Domain Dedication)</strong></a>. Full legal text in <a href="LICENSE"><code>LICENSE</code></a>.',
      'footer.p2': 'External Python dependencies installed via <code>uv</code>/<code>pip</code> (such as NumPy, SciPy, librosa, soundfile, mido, PySide6, pyqtgraph, matplotlib, and Click) retain their original licenses. Repository author: <a href="https://github.com/lorenhey" target="_blank" rel="noopener noreferrer">lorenhey</a>.'
    }
  };

  function fmtSigned(val, decimals = 1, unit = '') {
    if (val === null || val === undefined || Number.isNaN(val)) return '—';
    const rounded = Number(val.toFixed(decimals));
    const sign = rounded > 0 ? '+' : (rounded < 0 ? '−' : '');
    const absStr = Math.abs(rounded).toFixed(decimals);
    return unit ? `${sign}${absStr} ${unit}` : `${sign}${absStr}`;
  }

  function fmtUnsigned(val, decimals = 1, unit = '') {
    if (val === null || val === undefined || Number.isNaN(val)) return '—';
    const str = Number(val).toFixed(decimals);
    return unit ? `${str} ${unit}` : str;
  }

  function classifyPlacement(medianMs, lang = 'es') {
    const isEn = lang === 'en';
    if (medianMs > 3.0) {
      return { label: isEn ? 'Behind (laid-back)' : 'Retrasado (laid-back)', cls: 'tone-behind' };
    }
    if (medianMs < -3.0) {
      return { label: isEn ? 'Ahead (push)' : 'Anticipado (push)', cls: 'tone-ahead' };
    }
    return { label: isEn ? 'On beat (pocket)' : 'Sobre el pulso (pocket)', cls: 'tone-pocket' };
  }

  function buildReferenceGrid(pattern) {
    const beatSec = 60.0 / pattern.bpm;
    const totalBeats = pattern.loopBars * pattern.beatsPerBar;
    const beats = [];
    const subdivisions = [];

    for (let b = 0; b < totalBeats; b++) {
      beats.push({ time: b * beatSec, beatNumber: b });
      for (let s = 0; s < 4; s++) {
        subdivisions.push({
          time: b * beatSec + (s * 0.25) * beatSec,
          fraction: s * 0.25,
          beatIndex: b
        });
      }
    }
    return { beats, subdivisions, beatSec };
  }

  function extractTrackEvents(pattern, role) {
    const beatSec = 60.0 / pattern.bpm;
    if (role === 'all') {
      const merged = [];
      pattern.tracks.forEach(tr => {
        tr.events.forEach(ev => {
          merged.push({
            time: ev.beatNumber * beatSec + (ev.subdivision * beatSec) + (ev.offsetMs / 1000.0),
            role: tr.role,
            originalEvent: ev
          });
        });
      });
      return merged;
    }

    const tr = pattern.tracks.find(t => t.role === role);
    if (!tr) return [];
    return tr.events.map(ev => ({
      time: ev.beatNumber * beatSec + (ev.subdivision * beatSec) + (ev.offsetMs / 1000.0),
      role: tr.role,
      originalEvent: ev
    }));
  }

  function inferHihatSwingPct(pattern) {
    const hhTr = pattern.tracks.find(t => t.role === 'hihat');
    if (!hhTr || !hhTr.events.length) return 50;
    const offbeats = hhTr.events
      .map(ev => ev.subdivision)
      .filter(s => s > 0.4 && s < 0.8);
    if (!offbeats.length) return 50;
    return Math.round(window.GrooveEngine.median(offbeats) * 100);
  }

  class GrooveApp {
    constructor() {
      this.lang = 'es';
      this.currentPresetId = 'j-dilla-drunken-pocket';
      this.diffRefPresetId = 'robotic-quantized-grid';
      this.diffTrackRole = 'snare';
      this.presetData = null;
      this.audioEngine = new window.GrooveEngine.GrooveAudioEngine();

      this.tempoBpm = 92.0;
      this.activeBeatIdx = -1;
      this.resizeRaf = null;

      this.timingResults = {};
      this.swingResult = null;
      this.relationalResult = null;
      this.diffResult = null;
      this.globalStats = { totalHits: 0, overallMadMs: 0, beatMs: 0 };
    }

    init() {
      this.bindDOMElements();
      this.initTheme();
      this.initLang();
      this.populateCatalogSelects();
      this.bindEvents();
      this.loadPreset(this.currentPresetId);

      this.audioEngine.onPlayhead((beatIdx) => {
        this.activeBeatIdx = beatIdx;
        this.updatePlaybackStatus();
        this.renderRasterOnly();
      });
    }

    t(key) {
      const dict = I18N[this.lang] || I18N.es;
      return dict[key] !== undefined ? dict[key] : (I18N.es[key] || key);
    }

    getPresetName(p) {
      if (!p) return '';
      return (this.lang === 'en' && p.nameEn) ? p.nameEn : p.name;
    }

    getPresetStyle(p) {
      if (!p) return '';
      return (this.lang === 'en' && p.styleEn) ? p.styleEn : p.style;
    }

    getPresetDescription(p) {
      if (!p) return '';
      return (this.lang === 'en' && p.descriptionEn) ? p.descriptionEn : p.description;
    }

    getTrackName(tr) {
      if (!tr) return '';
      return (this.lang === 'en' && tr.nameEn) ? tr.nameEn : tr.name;
    }

    initLang() {
      let saved = 'es';
      try {
        const stored = localStorage.getItem('groovescope-lang');
        if (stored === 'en' || stored === 'es') {
          saved = stored;
        }
      } catch (e) {
        saved = 'es';
      }
      this.applyLang(saved, false);
    }

    applyLang(lang, shouldRender = true) {
      const normalized = (lang === 'en') ? 'en' : 'es';
      this.lang = normalized;
      document.documentElement.lang = normalized;
      document.title = this.t('page.title');

      try {
        localStorage.setItem('groovescope-lang', normalized);
      } catch (e) {
        // Ignore storage restrictions
      }

      if (this.dom.langButtons) {
        this.dom.langButtons.forEach(btn => {
          const active = btn.getAttribute('data-lang-choice') === normalized;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
      }

      document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        el.textContent = this.t(key);
      });

      document.querySelectorAll('[data-i18n-html]').forEach(el => {
        const key = el.getAttribute('data-i18n-html');
        el.innerHTML = this.t(key);
      });

      document.querySelectorAll('[data-i18n-aria]').forEach(el => {
        const key = el.getAttribute('data-i18n-aria');
        el.setAttribute('aria-label', this.t(key));
      });

      this.populateCatalogSelects();
      this.updatePresetDescription();
      this.updatePlaybackStatus();

      if (shouldRender && this.presetData) {
        this.render();
      }
    }

    initTheme() {
      let saved = 'system';
      try {
        const stored = localStorage.getItem('groovescope-theme');
        if (stored === 'light' || stored === 'dark' || stored === 'system') {
          saved = stored;
        }
      } catch (e) {
        saved = 'system';
      }
      this.applyTheme(saved, false);

      if (window.matchMedia) {
        this.colorSchemeMedia = window.matchMedia('(prefers-color-scheme: dark)');
        const onSchemeChange = () => {
          if (this.themeMode === 'system') {
            this.render();
          }
        };
        if (this.colorSchemeMedia.addEventListener) {
          this.colorSchemeMedia.addEventListener('change', onSchemeChange);
        } else if (this.colorSchemeMedia.addListener) {
          this.colorSchemeMedia.addListener(onSchemeChange);
        }
      }
    }

    applyTheme(mode, shouldRender = true) {
      const normalized = (mode === 'light' || mode === 'dark') ? mode : 'system';
      this.themeMode = normalized;
      document.documentElement.dataset.theme = normalized;

      try {
        localStorage.setItem('groovescope-theme', normalized);
      } catch (e) {
        // Ignore storage restrictions
      }

      if (this.dom.themeButtons) {
        this.dom.themeButtons.forEach(btn => {
          const active = btn.getAttribute('data-theme-choice') === normalized;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
      }

      if (shouldRender && this.presetData) {
        this.render();
      }
    }

    bindDOMElements() {
      this.dom = {
        langButtons: Array.from(document.querySelectorAll('[data-lang-choice]')),
        themeButtons: Array.from(document.querySelectorAll('[data-theme-choice]')),
        rasterCanvas: document.getElementById('raster-canvas'),
        timingSummaryBody: document.getElementById('timing-summary-body'),
        timingSummaryFoot: document.getElementById('timing-summary-foot'),
        distKickContainer: document.getElementById('dist-kick-container'),
        distSnareContainer: document.getElementById('dist-snare-container'),
        distHihatContainer: document.getElementById('dist-hihat-container'),
        distBassContainer: document.getElementById('dist-bass-container'),
        swingPlotContainer: document.getElementById('swing-plot-container'),
        swingSummaryLine: document.getElementById('swing-summary-line'),
        relationalListContainer: document.getElementById('relational-list-container'),
        diffComparisonContainer: document.getElementById('diff-comparison-container'),

        presetSelect: document.getElementById('preset-select'),
        presetDescription: document.getElementById('preset-description'),
        diffRefSelect: document.getElementById('diff-ref-select'),
        diffTrackSelect: document.getElementById('diff-track-select'),

        sliderTempo: document.getElementById('slider-tempo'),
        valTempo: document.getElementById('val-tempo'),
        sliderSnareOffset: document.getElementById('slider-snare-offset'),
        valSnareOffset: document.getElementById('val-snare-offset'),
        sliderKickOffset: document.getElementById('slider-kick-offset'),
        valKickOffset: document.getElementById('val-kick-offset'),
        sliderSwing: document.getElementById('slider-swing'),
        valSwing: document.getElementById('val-swing'),

        btnPlay: document.getElementById('btn-play'),
        btnStop: document.getElementById('btn-stop'),
        playbackStatus: document.getElementById('playback-status'),
        btnResetPreset: document.getElementById('btn-reset-preset'),
        btnExportJson: document.getElementById('btn-export-json'),
        btnExportCsv: document.getElementById('btn-export-csv'),

        muteKick: document.getElementById('mute-kick'),
        muteSnare: document.getElementById('mute-snare'),
        muteHihat: document.getElementById('mute-hihat'),
        muteBass: document.getElementById('mute-bass'),
        muteClick: document.getElementById('mute-click')
      };
    }

    populateCatalogSelects() {
      const catalog = window.GrooveCatalog || [];

      if (this.dom.presetSelect) {
        this.dom.presetSelect.innerHTML = '';
        catalog.forEach(item => {
          const opt = document.createElement('option');
          opt.value = item.id;
          opt.textContent = `${this.getPresetName(item)} (${item.bpm} BPM)`;
          this.dom.presetSelect.appendChild(opt);
        });
        this.dom.presetSelect.value = this.currentPresetId;
      }

      if (this.dom.diffRefSelect) {
        this.dom.diffRefSelect.innerHTML = '';
        catalog.forEach(item => {
          const opt = document.createElement('option');
          opt.value = item.id;
          opt.textContent = `${this.getPresetName(item)} (${item.bpm} BPM)`;
          this.dom.diffRefSelect.appendChild(opt);
        });
        this.dom.diffRefSelect.value = this.diffRefPresetId;
      }
    }

    updatePresetDescription() {
      if (!this.dom.presetDescription) return;
      const p = this.presetData || (window.GrooveCatalog || []).find(item => item.id === this.currentPresetId);
      if (!p) return;
      this.dom.presetDescription.textContent = `${this.getPresetStyle(p)}. ${this.getPresetDescription(p)}`;
    }

    bindEvents() {
      if (this.dom.langButtons) {
        this.dom.langButtons.forEach(btn => {
          btn.addEventListener('click', () => {
            const choice = btn.getAttribute('data-lang-choice');
            this.applyLang(choice, true);
          });
        });
      }

      if (this.dom.themeButtons) {
        this.dom.themeButtons.forEach(btn => {
          btn.addEventListener('click', () => {
            const choice = btn.getAttribute('data-theme-choice');
            this.applyTheme(choice, true);
          });
        });
      }

      if (this.dom.presetSelect) {
        this.dom.presetSelect.addEventListener('change', (e) => {
          this.loadPreset(e.target.value);
        });
      }

      if (this.dom.diffRefSelect) {
        this.dom.diffRefSelect.addEventListener('change', (e) => {
          this.diffRefPresetId = e.target.value;
          this.computeDiff();
          this.renderDiffComparison();
        });
      }

      if (this.dom.diffTrackSelect) {
        this.dom.diffTrackSelect.addEventListener('change', (e) => {
          this.diffTrackRole = e.target.value;
          this.computeDiff();
          this.renderDiffComparison();
        });
      }

      if (this.dom.sliderTempo) {
        this.dom.sliderTempo.addEventListener('input', (e) => {
          this.setTempo(parseFloat(e.target.value));
        });
      }

      if (this.dom.sliderSnareOffset) {
        this.dom.sliderSnareOffset.addEventListener('input', (e) => {
          const val = parseFloat(e.target.value);
          this.shiftTrackOffset('snare', val);
          if (this.dom.valSnareOffset) {
            this.dom.valSnareOffset.textContent = fmtSigned(val, 1, 'ms');
          }
        });
      }

      if (this.dom.sliderKickOffset) {
        this.dom.sliderKickOffset.addEventListener('input', (e) => {
          const val = parseFloat(e.target.value);
          this.shiftTrackOffset('kick', val);
          if (this.dom.valKickOffset) {
            this.dom.valKickOffset.textContent = fmtSigned(val, 1, 'ms');
          }
        });
      }

      if (this.dom.sliderSwing) {
        this.dom.sliderSwing.addEventListener('input', (e) => {
          const val = parseFloat(e.target.value);
          this.setHihatSwing(val / 100.0);
          if (this.dom.valSwing) {
            this.dom.valSwing.textContent = `${val.toFixed(0)}%`;
          }
        });
      }

      if (this.dom.btnPlay) {
        this.dom.btnPlay.addEventListener('click', () => this.playAudio());
      }
      if (this.dom.btnStop) {
        this.dom.btnStop.addEventListener('click', () => this.stopAudio());
      }
      if (this.dom.btnResetPreset) {
        this.dom.btnResetPreset.addEventListener('click', () => this.loadPreset(this.currentPresetId));
      }

      ['kick', 'snare', 'hihat', 'bass', 'click'].forEach(role => {
        const key = 'mute' + role.charAt(0).toUpperCase() + role.slice(1);
        if (this.dom[key]) {
          this.dom[key].addEventListener('change', (e) => {
            this.audioEngine.setMute(role, e.target.checked);
          });
        }
      });

      if (this.dom.btnExportJson) {
        this.dom.btnExportJson.addEventListener('click', () => this.exportJsonReport());
      }
      if (this.dom.btnExportCsv) {
        this.dom.btnExportCsv.addEventListener('click', () => this.exportCsvTiming());
      }

      window.addEventListener('resize', () => {
        if (this.resizeRaf) cancelAnimationFrame(this.resizeRaf);
        this.resizeRaf = requestAnimationFrame(() => this.render());
      });
    }

    loadPreset(presetId) {
      const p = window.GrooveCatalog.find(item => item.id === presetId) || window.GrooveCatalog[0];
      this.currentPresetId = p.id;
      this.presetData = JSON.parse(JSON.stringify(p));
      this.tempoBpm = this.presetData.bpm;

      if (this.dom.presetSelect && this.dom.presetSelect.value !== p.id) {
        this.dom.presetSelect.value = p.id;
      }

      this.updatePresetDescription();

      if (this.dom.sliderTempo) {
        this.dom.sliderTempo.value = this.tempoBpm;
      }
      if (this.dom.valTempo) {
        this.dom.valTempo.textContent = `${this.tempoBpm.toFixed(0)} BPM`;
      }

      const snareTr = this.presetData.tracks.find(t => t.role === 'snare');
      if (snareTr && this.dom.sliderSnareOffset) {
        this.dom.sliderSnareOffset.value = snareTr.nominalOffsetMs;
        if (this.dom.valSnareOffset) {
          this.dom.valSnareOffset.textContent = fmtSigned(snareTr.nominalOffsetMs, 1, 'ms');
        }
      }

      const kickTr = this.presetData.tracks.find(t => t.role === 'kick');
      if (kickTr && this.dom.sliderKickOffset) {
        this.dom.sliderKickOffset.value = kickTr.nominalOffsetMs;
        if (this.dom.valKickOffset) {
          this.dom.valKickOffset.textContent = fmtSigned(kickTr.nominalOffsetMs, 1, 'ms');
        }
      }

      const swingPct = inferHihatSwingPct(this.presetData);
      if (this.dom.sliderSwing) {
        this.dom.sliderSwing.value = Math.max(50, Math.min(72, swingPct));
      }
      if (this.dom.valSwing) {
        this.dom.valSwing.textContent = `${swingPct}%`;
      }

      this.audioEngine.loadPattern(this.presetData);
      this.computeMetrics();
      this.render();
    }

    setTempo(bpm) {
      this.tempoBpm = bpm;
      if (this.presetData) this.presetData.bpm = bpm;
      this.audioEngine.setTempo(bpm);
      if (this.dom.valTempo) {
        this.dom.valTempo.textContent = `${bpm.toFixed(0)} BPM`;
      }
      this.computeMetrics();
      this.render();
    }

    shiftTrackOffset(role, targetOffsetMs) {
      if (!this.presetData) return;
      const tr = this.presetData.tracks.find(t => t.role === role);
      if (!tr) return;

      const deltaShift = targetOffsetMs - tr.nominalOffsetMs;
      tr.nominalOffsetMs = targetOffsetMs;
      tr.events.forEach(ev => {
        ev.offsetMs += deltaShift;
      });

      this.audioEngine.loadPattern(this.presetData);
      this.computeMetrics();
      this.render();
    }

    setHihatSwing(ratio) {
      if (!this.presetData) return;
      const hhTr = this.presetData.tracks.find(t => t.role === 'hihat');
      if (!hhTr) return;

      hhTr.events.forEach(ev => {
        if (ev.subdivision > 0.4 && ev.subdivision < 0.8) {
          ev.subdivision = ratio;
        }
      });

      this.audioEngine.loadPattern(this.presetData);
      this.computeMetrics();
      this.render();
    }

    playAudio() {
      this.audioEngine.start();
      if (this.dom.btnPlay) {
        this.dom.btnPlay.setAttribute('aria-pressed', 'true');
        this.dom.btnPlay.classList.add('is-active');
      }
      this.updatePlaybackStatus();
    }

    stopAudio() {
      this.audioEngine.stop();
      this.activeBeatIdx = -1;
      if (this.dom.btnPlay) {
        this.dom.btnPlay.setAttribute('aria-pressed', 'false');
        this.dom.btnPlay.classList.remove('is-active');
      }
      this.updatePlaybackStatus();
      this.renderRasterOnly();
    }

    updatePlaybackStatus() {
      if (!this.dom.playbackStatus) return;
      const isEn = this.lang === 'en';
      if (!this.audioEngine.isPlaying || !this.presetData) {
        this.dom.playbackStatus.textContent = isEn ? 'Stopped' : 'Detenido';
        return;
      }
      if (this.activeBeatIdx >= 0) {
        const bar = Math.floor(this.activeBeatIdx / this.presetData.beatsPerBar) + 1;
        const beat = (this.activeBeatIdx % this.presetData.beatsPerBar) + 1;
        this.dom.playbackStatus.textContent = isEn
          ? `Playing · bar ${bar}, beat ${beat}`
          : `Reproduciendo · compás ${bar}, pulso ${beat}`;
      } else {
        this.dom.playbackStatus.textContent = isEn ? 'Playing…' : 'Reproduciendo…';
      }
    }

    computeMetrics() {
      if (!this.presetData) return;
      const p = this.presetData;
      const { beats, subdivisions, beatSec } = buildReferenceGrid(p);

      this.timingResults = {};
      let totalHits = 0;
      let allDeltas = [];

      p.tracks.forEach(tr => {
        const events = extractTrackEvents(p, tr.role);
        const res = window.GrooveEngine.computeMicrotiming(events, beats, subdivisions);
        this.timingResults[tr.role] = res;
        totalHits += events.length;
        allDeltas = allDeltas.concat(res.deltasMs);
      });

      this.globalStats = {
        totalHits: totalHits,
        overallMadMs: window.GrooveEngine.mad(allDeltas),
        beatMs: beatSec * 1000.0
      };

      const hhEvents = extractTrackEvents(p, 'hihat');
      this.swingResult = window.GrooveEngine.computeSwingRatio(hhEvents);

      const kickEvents = extractTrackEvents(p, 'kick');
      const bassEvents = extractTrackEvents(p, 'bass');
      const snareEvents = extractTrackEvents(p, 'snare');

      this.relationalResult = {
        beatMs: beatSec * 1000.0,
        bassVsKick: window.GrooveEngine.computeRelationalTiming(kickEvents, bassEvents),
        snareVsHh: window.GrooveEngine.computeRelationalTiming(hhEvents, snareEvents),
        kickVsHh: window.GrooveEngine.computeRelationalTiming(hhEvents, kickEvents)
      };

      this.computeDiff();
    }

    computeDiff() {
      if (!this.presetData) return;
      const refPreset = window.GrooveCatalog.find(c => c.id === this.diffRefPresetId) || window.GrooveCatalog[0];
      const gridA = buildReferenceGrid(refPreset);
      const gridB = buildReferenceGrid(this.presetData);
      const eventsA = extractTrackEvents(refPreset, this.diffTrackRole);
      const eventsB = extractTrackEvents(this.presetData, this.diffTrackRole);

      const comp = window.GrooveEngine.comparePerformances(
        eventsA,
        eventsB,
        gridA.beats,
        gridA.subdivisions,
        gridB.beats,
        gridB.subdivisions
      );

      this.diffResult = Object.assign({}, comp, {
        refPresetName: refPreset.name,
        refPresetNameEn: refPreset.nameEn || refPreset.name,
        refBpm: refPreset.bpm,
        activePresetName: this.presetData.name,
        activePresetNameEn: this.presetData.nameEn || this.presetData.name,
        activeBpm: this.presetData.bpm,
        trackRole: this.diffTrackRole
      });
    }

    render() {
      const isEn = this.lang === 'en';
      this.renderRasterOnly();
      this.renderTimingSummaryTable();

      if (this.timingResults.kick && this.dom.distKickContainer) {
        window.GroovePlotter.renderDistribution(
          this.dom.distKickContainer,
          this.timingResults.kick.deltasMs,
          isEn ? 'Kick' : 'Bombo (Kick)',
          this.lang
        );
      }
      if (this.timingResults.snare && this.dom.distSnareContainer) {
        window.GroovePlotter.renderDistribution(
          this.dom.distSnareContainer,
          this.timingResults.snare.deltasMs,
          isEn ? 'Snare' : 'Caja (Snare)',
          this.lang
        );
      }
      if (this.timingResults.hihat && this.dom.distHihatContainer) {
        window.GroovePlotter.renderDistribution(
          this.dom.distHihatContainer,
          this.timingResults.hihat.deltasMs,
          'Hi-Hat',
          this.lang
        );
      }
      if (this.timingResults.bass && this.dom.distBassContainer) {
        window.GroovePlotter.renderDistribution(
          this.dom.distBassContainer,
          this.timingResults.bass.deltasMs,
          isEn ? 'Bass' : 'Bajo (Bass)',
          this.lang
        );
      }

      if (this.swingResult && this.dom.swingPlotContainer) {
        window.GroovePlotter.renderSwingEvolution(this.dom.swingPlotContainer, this.swingResult, this.lang);
      }
      this.renderSwingSummary();
      this.renderRelationalTable();
      this.renderDiffComparison();
    }

    renderRasterOnly() {
      if (this.dom.rasterCanvas && this.presetData) {
        window.GroovePlotter.renderRaster(this.dom.rasterCanvas, this.presetData, this.activeBeatIdx, this.lang);
      }
    }

    renderTimingSummaryTable() {
      if (!this.dom.timingSummaryBody || !this.presetData) return;
      const isEn = this.lang === 'en';

      const rows = this.presetData.tracks.map(tr => {
        const res = this.timingResults[tr.role];
        if (!res) return '';
        const placement = classifyPlacement(res.medianOffsetMs, this.lang);
        return `
          <tr>
            <td>${this.getTrackName(tr)}</td>
            <td class="num">${res.count}</td>
            <td class="num ${placement.cls}">${fmtSigned(res.medianOffsetMs, 1)}</td>
            <td class="num">${fmtUnsigned(res.madOffsetMs, 1)}</td>
            <td class="num">${fmtUnsigned(res.sigmaMs, 1)}</td>
            <td class="num">${fmtSigned(res.medianPhase, 3)}</td>
            <td class="${placement.cls}">${placement.label}</td>
          </tr>
        `;
      }).join('');

      this.dom.timingSummaryBody.innerHTML = rows;

      if (this.dom.timingSummaryFoot) {
        const swPct = this.swingResult ? `${this.swingResult.swingPercentage.toFixed(1)}%` : '—';
        const ensembleLabel = isEn
          ? `Ensemble (${this.tempoBpm.toFixed(0)} BPM, ${this.globalStats.beatMs.toFixed(0)} ms/beat)`
          : `Conjunto (${this.tempoBpm.toFixed(0)} BPM, ${this.globalStats.beatMs.toFixed(0)} ms/pulso)`;
        const swingFootLabel = isEn ? `Hi-Hat Swing: ${swPct}` : `Swing Hi-Hat: ${swPct}`;
        this.dom.timingSummaryFoot.innerHTML = `
          <tr>
            <th>${ensembleLabel}</th>
            <th class="num">${this.globalStats.totalHits}</th>
            <th class="num">—</th>
            <th class="num">${this.globalStats.overallMadMs.toFixed(1)}</th>
            <th class="num">${window.GrooveEngine.stdDevFromMad(this.globalStats.overallMadMs).toFixed(1)}</th>
            <th class="num">—</th>
            <th>${swingFootLabel}</th>
          </tr>
        `;
      }
    }

    renderRelationalTable() {
      if (!this.dom.relationalListContainer || !this.relationalResult) return;
      const isEn = this.lang === 'en';
      const beatMs = this.relationalResult.beatMs;
      const pairs = isEn
        ? [
            {
              label: 'Bass relative to Kick (<i>t</i><sub>bass</sub> − <i>t</i><sub>kick</sub>)',
              res: this.relationalResult.bassVsKick,
              posText: 'Bass behind kick',
              negText: 'Bass ahead of kick',
              zeroText: 'Simultaneous onset'
            },
            {
              label: 'Snare relative to Hi-Hat (<i>t</i><sub>snare</sub> − <i>t</i><sub>hihat</sub>)',
              res: this.relationalResult.snareVsHh,
              posText: 'Snare behind hi-hat',
              negText: 'Snare ahead of hi-hat',
              zeroText: 'Snare aligned with hi-hat'
            },
            {
              label: 'Kick relative to Hi-Hat (<i>t</i><sub>kick</sub> − <i>t</i><sub>hihat</sub>)',
              res: this.relationalResult.kickVsHh,
              posText: 'Kick behind hi-hat',
              negText: 'Kick ahead of hi-hat',
              zeroText: 'Kick aligned with hi-hat'
            }
          ]
        : [
            {
              label: 'Bajo respecto a Bombo (<i>t</i><sub>bajo</sub> − <i>t</i><sub>bombo</sub>)',
              res: this.relationalResult.bassVsKick,
              posText: 'Bajo detrás del bombo',
              negText: 'Bajo adelantado al bombo',
              zeroText: 'Ataque simultáneo'
            },
            {
              label: 'Caja respecto a Hi-Hat (<i>t</i><sub>caja</sub> − <i>t</i><sub>hihat</sub>)',
              res: this.relationalResult.snareVsHh,
              posText: 'Caja más retrasada que el platillo',
              negText: 'Caja adelantada al platillo',
              zeroText: 'Caja alineada al platillo'
            },
            {
              label: 'Bombo respecto a Hi-Hat (<i>t</i><sub>bombo</sub> − <i>t</i><sub>hihat</sub>)',
              res: this.relationalResult.kickVsHh,
              posText: 'Bombo detrás del platillo',
              negText: 'Bombo adelantado al platillo',
              zeroText: 'Bombo alineado al platillo'
            }
          ];

      const noPairsMsg = isEn ? 'No pairs within ±120 ms' : 'Sin pares dentro de ±120 ms';

      const bodyHtml = pairs.map(item => {
        const r = item.res;
        if (!r || r.count === 0 || r.medianDeltaMs === null) {
          return `
            <tr>
              <td>${item.label}</td>
              <td class="num">0</td>
              <td class="num">—</td>
              <td class="num">—</td>
              <td class="num">—</td>
              <td class="muted">${noPairsMsg}</td>
            </tr>
          `;
        }
        const phase = beatMs > 0 ? (r.medianDeltaMs / beatMs) : 0;
        const tone = classifyPlacement(r.medianDeltaMs, this.lang);
        let reading = item.zeroText;
        if (r.medianDeltaMs > 3.0) reading = item.posText;
        else if (r.medianDeltaMs < -3.0) reading = item.negText;

        return `
          <tr>
            <td>${item.label}</td>
            <td class="num">${r.count}</td>
            <td class="num ${tone.cls}">${fmtSigned(r.medianDeltaMs, 1)}</td>
            <td class="num">${fmtUnsigned(r.madDeltaMs, 1)}</td>
            <td class="num">${fmtSigned(phase, 3)}</td>
            <td>${reading}</td>
          </tr>
        `;
      }).join('');

      const thRel = isEn ? 'Inter-instrumental relation' : 'Relación inter-instrumental';
      const thPairs = isEn ? 'Pairs (n)' : 'Pares (n)';
      const thMed = isEn ? 'Median Δt (ms)' : 'Mediana Δt (ms)';
      const thPhase = isEn ? 'Relative phase (φ)' : 'Fase relativa (φ)';
      const thReading = isEn ? 'Descriptive reading' : 'Lectura descriptiva';

      this.dom.relationalListContainer.innerHTML = `
        <table class="data-table">
          <thead>
            <tr>
              <th>${thRel}</th>
              <th class="num">${thPairs}</th>
              <th class="num">${thMed}</th>
              <th class="num">MAD (ms)</th>
              <th class="num">${thPhase}</th>
              <th>${thReading}</th>
            </tr>
          </thead>
          <tbody>${bodyHtml}</tbody>
        </table>
      `;
    }

    renderSwingSummary() {
      if (!this.dom.swingSummaryLine || !this.swingResult) return;
      const isEn = this.lang === 'en';
      const s = this.swingResult;
      const desc = window.GrooveEngine.describeSwing(s.medianRatio, this.lang);
      this.dom.swingSummaryLine.textContent = isEn
        ? `Hi-Hat median swing: ${(s.medianRatio * 100).toFixed(1)}% (MAD ${(s.madRatio * 100).toFixed(2)}%, ${s.ratios.length} pairs) — ${desc}.`
        : `Mediana de swing en Hi-Hat: ${(s.medianRatio * 100).toFixed(1)}% (MAD ${(s.madRatio * 100).toFixed(2)}%, ${s.ratios.length} pares) — ${desc}.`;
    }

    renderDiffComparison() {
      if (!this.dom.diffComparisonContainer || !this.diffResult) return;
      const isEn = this.lang === 'en';
      const d = this.diffResult;
      const trackLabels = isEn
        ? {
            snare: 'Snare',
            kick: 'Kick',
            hihat: 'Hi-Hat',
            bass: 'Bass',
            all: 'All tracks'
          }
        : {
            snare: 'Caja (Snare)',
            kick: 'Bombo (Kick)',
            hihat: 'Hi-Hat',
            bass: 'Bajo (Bass)',
            all: 'Todas las pistas'
          };
      const trackLabel = trackLabels[d.trackRole] || d.trackRole;

      const ratioStr = d.tightnessRatio === null
        ? '— (MAD_A = 0)'
        : `${d.tightnessRatio.toFixed(2)}×`;

      const beatMsA = 60000.0 / d.refBpm;
      const beatMsB = 60000.0 / d.activeBpm;

      const refName = isEn ? d.refPresetNameEn : d.refPresetName;
      const activeName = isEn ? d.activePresetNameEn : d.activePresetName;

      let tighterText = d.tighterTake;
      if (isEn) {
        if (d.tighterTakeKey === 'takeA') tighterText = 'Lower dispersion (MAD) in Take A';
        else if (d.tighterTakeKey === 'takeB') tighterText = 'Lower dispersion (MAD) in Take B';
        else tighterText = 'Equivalent dispersion';
      }

      const thMetric = isEn ? `Metric — ${trackLabel}` : `Métrica — ${trackLabel}`;
      const thA = isEn ? 'Take A · Reference' : 'Toma A · Referencia';
      const thB = isEn ? 'Take B · Active' : 'Toma B · Activa';
      const thDiff = isEn ? 'Difference (B − A)' : 'Diferencia (B − A)';

      const rowTempo = isEn ? 'Pattern & local tempo' : 'Patrón y tempo local';
      const rowCount = isEn ? 'Compared events (n)' : 'Eventos comparados (n)';
      const rowMed = isEn ? 'Median offset Δt (ms)' : 'Mediana de desfase Δt (ms)';
      const rowPhase = isEn ? 'Median normalized phase φ (Δt / T<sub>beat</sub>)' : 'Fase normalizada mediana φ (Δt / T<sub>beat</sub>)';
      const rowMad = isEn ? 'Dispersion MAD (ms)' : 'Dispersión MAD (ms)';
      const rowSigma = isEn ? 'Equivalent scale σ<sub>MAD</sub> (ms)' : 'Escala equivalente σ<sub>MAD</sub> (ms)';

      const noteHtml = isEn
        ? `<strong>Note (${refName} vs. ${activeName}):</strong> ${tighterText} (ratio MAD<sub>B</sub>/MAD<sub>A</sub>: <code>${ratioStr}</code>). Median placement difference is <code>${fmtSigned(d.diffMedianMs, 1, 'ms')}</code> (<code>${fmtSigned(d.diffMedianPhase, 3)}</code> of a beat). Each take is evaluated against its own local grid; neither offset nor dispersion represents a tempo error.`
        : `<strong>Observación (${refName} vs. ${activeName}):</strong> ${tighterText} (razón MAD<sub>B</sub>/MAD<sub>A</sub>: <code>${ratioStr}</code>). La diferencia de posición mediana es <code>${fmtSigned(d.diffMedianMs, 1, 'ms')}</code> (<code>${fmtSigned(d.diffMedianPhase, 3)}</code> de pulso). Cada toma se evalúa sobre su propia cuadrícula local; ni el desplazamiento ni la dispersión representan error de tempo.`;

      this.dom.diffComparisonContainer.innerHTML = `
        <table class="data-table">
          <thead>
            <tr>
              <th>${thMetric}</th>
              <th class="num">${thA}</th>
              <th class="num">${thB}</th>
              <th class="num">${thDiff}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>${rowTempo}</td>
              <td class="num">${d.refBpm.toFixed(0)} BPM (${beatMsA.toFixed(0)} ms)</td>
              <td class="num">${d.activeBpm.toFixed(0)} BPM (${beatMsB.toFixed(0)} ms)</td>
              <td class="num">${fmtSigned(d.activeBpm - d.refBpm, 0, 'BPM')}</td>
            </tr>
            <tr>
              <td>${rowCount}</td>
              <td class="num">${d.takeA.count}</td>
              <td class="num">${d.takeB.count}</td>
              <td class="num">${fmtSigned(d.takeB.count - d.takeA.count, 0)}</td>
            </tr>
            <tr>
              <td>${rowMed}</td>
              <td class="num">${fmtSigned(d.takeA.medianOffsetMs, 1)}</td>
              <td class="num">${fmtSigned(d.takeB.medianOffsetMs, 1)}</td>
              <td class="num">${fmtSigned(d.diffMedianMs, 1)}</td>
            </tr>
            <tr>
              <td>${rowPhase}</td>
              <td class="num">${fmtSigned(d.takeA.medianPhase, 3)}</td>
              <td class="num">${fmtSigned(d.takeB.medianPhase, 3)}</td>
              <td class="num">${fmtSigned(d.diffMedianPhase, 3)}</td>
            </tr>
            <tr>
              <td>${rowMad}</td>
              <td class="num">${fmtUnsigned(d.takeA.madOffsetMs, 1)}</td>
              <td class="num">${fmtUnsigned(d.takeB.madOffsetMs, 1)}</td>
              <td class="num">${fmtSigned(d.diffMadMs, 1)}</td>
            </tr>
            <tr>
              <td>${rowSigma}</td>
              <td class="num">${fmtUnsigned(d.takeA.sigmaMs, 1)}</td>
              <td class="num">${fmtUnsigned(d.takeB.sigmaMs, 1)}</td>
              <td class="num">${fmtSigned(d.takeB.sigmaMs - d.takeA.sigmaMs, 1)}</td>
            </tr>
          </tbody>
        </table>
        <p class="table-note">${noteHtml}</p>
      `;
    }

    getTimingReport() {
      const rep = [];
      for (const role in this.timingResults) {
        const res = this.timingResults[role];
        rep.push({
          role: role,
          name: role.toUpperCase(),
          medianOffsetMs: res.medianOffsetMs,
          madOffsetMs: res.madOffsetMs,
          sigmaMs: res.sigmaMs,
          medianPhase: res.medianPhase,
          count: res.count
        });
      }
      return rep;
    }

    getSwingReport() {
      if (this.swingResult) {
        return Object.assign({}, this.swingResult, {
          description: window.GrooveEngine.describeSwing(this.swingResult.medianRatio, this.lang)
        });
      }
      return {
        medianRatio: 0.5,
        madRatio: 0,
        description: window.GrooveEngine.describeSwing(0.5, this.lang)
      };
    }

    getRelationalReport() {
      const bk = this.relationalResult ? this.relationalResult.bassVsKick : null;
      const sh = this.relationalResult ? this.relationalResult.snareVsHh : null;
      const kh = this.relationalResult ? this.relationalResult.kickVsHh : null;
      return {
        bassKickMs: bk ? bk.medianDeltaMs : null,
        bassKickMadMs: bk ? bk.madDeltaMs : null,
        snareHiHatMs: sh ? sh.medianDeltaMs : null,
        snareHiHatMadMs: sh ? sh.madDeltaMs : null,
        kickHiHatMs: kh ? kh.medianDeltaMs : null,
        kickHiHatMadMs: kh ? kh.madDeltaMs : null
      };
    }

    getSummary() {
      const p = this.presetData;
      const snareRes = this.timingResults.snare;
      return {
        name: this.getPresetName(p),
        style: this.getPresetStyle(p),
        bpm: p.bpm,
        snareMedianMs: snareRes ? snareRes.medianOffsetMs : 0,
        snareMedianPhase: snareRes ? snareRes.medianPhase : 0,
        swingRatio: this.swingResult ? this.swingResult.medianRatio : 0.5,
        swingDesc: this.swingResult
          ? window.GrooveEngine.describeSwing(this.swingResult.medianRatio, this.lang)
          : window.GrooveEngine.describeSwing(0.5, this.lang),
        overallMadMs: this.globalStats.overallMadMs
      };
    }

    exportJsonReport() {
      const data = {
        summary: this.getSummary(),
        timing_breakdown: this.getTimingReport(),
        swing_analysis: this.getSwingReport(),
        relational_timing: this.getRelationalReport(),
        metadata: {
          software: 'groovescope',
          version: '2.0.0',
          engine: 'groove-engine.js',
          license: 'CC0-1.0'
        }
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `groovescope_${this.currentPresetId}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    exportCsvTiming() {
      let csv = 'track,subdivision_fraction,ref_time_s,event_time_s,offset_ms,phase_fraction\n';
      const p = this.presetData;
      p.tracks.forEach(tr => {
        const res = this.timingResults[tr.role];
        if (res && res.items) {
          res.items.forEach(it => {
            csv += `${tr.role},${it.subdivisionFraction.toFixed(2)},${it.refTime.toFixed(4)},${it.time.toFixed(4)},${it.deltaMs.toFixed(2)},${it.phase.toFixed(4)}\n`;
          });
        }
      });
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `groovescope_events_${this.currentPresetId}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const app = new GrooveApp();
    app.init();
    window.grooveApp = app;
  });
})(typeof window !== 'undefined' ? window : this);
