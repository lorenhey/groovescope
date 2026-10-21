/**
 * groove-app.js - Main Application Controller for groovescope workbench.
 * Wires real-time sliders, preset loaders, Canvas/SVG visualizers,
 * Web Audio playback, and performance comparisons.
 * 
 * Part of groovescope v2.0.0
 */

(function (window) {
  'use strict';

  class GrooveApp {
    constructor() {
      this.currentPresetId = 'j-dilla-drunken-pocket';
      this.presetData = null;
      this.audioEngine = new window.GrooveEngine.GrooveAudioEngine();

      this.tempoBpm = 92.0;
      this.activeBeatIdx = -1;

      // Analysis cache
      this.timingResults = {};
      this.swingResult = null;
      this.relationalResult = null;
      this.diffResult = null;
    }

    init() {
      this.bindDOMElements();
      this.bindEvents();
      this.loadPreset(this.currentPresetId);
      this.initCli();

      // Audio playhead sync
      this.audioEngine.onPlayhead((beatIdx) => {
        this.activeBeatIdx = beatIdx;
        this.renderRasterOnly();
      });
    }

    bindDOMElements() {
      this.dom = {
        // Visualizers
        rasterCanvas: document.getElementById('raster-canvas'),
        distKickContainer: document.getElementById('dist-kick-container'),
        distSnareContainer: document.getElementById('dist-snare-container'),
        distHihatContainer: document.getElementById('dist-hihat-container'),
        distBassContainer: document.getElementById('dist-bass-container'),
        swingPlotContainer: document.getElementById('swing-plot-container'),
        relationalListContainer: document.getElementById('relational-list-container'),
        diffComparisonContainer: document.getElementById('diff-comparison-container'),
        cliTerminal: document.getElementById('cli-terminal'),
        cliInput: document.getElementById('cli-input'),

        // Selectors & Sliders
        presetSelect: document.getElementById('preset-select'),
        sliderTempo: document.getElementById('slider-tempo'),
        valTempo: document.getElementById('val-tempo'),
        sliderSnareOffset: document.getElementById('slider-snare-offset'),
        valSnareOffset: document.getElementById('val-snare-offset'),
        sliderKickOffset: document.getElementById('slider-kick-offset'),
        valKickOffset: document.getElementById('val-kick-offset'),
        sliderSwing: document.getElementById('slider-swing'),
        valSwing: document.getElementById('val-swing'),

        // Buttons
        btnPlay: document.getElementById('btn-play'),
        btnStop: document.getElementById('btn-stop'),
        btnResetPreset: document.getElementById('btn-reset-preset'),
        btnExportJson: document.getElementById('btn-export-json'),
        btnExportCsv: document.getElementById('btn-export-csv'),

        // Mute / Solo toggles
        muteKick: document.getElementById('mute-kick'),
        muteSnare: document.getElementById('mute-snare'),
        muteHihat: document.getElementById('mute-hihat'),
        muteBass: document.getElementById('mute-bass'),
        muteClick: document.getElementById('mute-click'),

        // KPI Cards
        kpiTempo: document.getElementById('kpi-tempo'),
        kpiSnareOffset: document.getElementById('kpi-snare-offset'),
        kpiSnareFeel: document.getElementById('kpi-snare-feel'),
        kpiSwingRatio: document.getElementById('kpi-swing-ratio'),
        kpiBassKick: document.getElementById('kpi-bass-kick'),
        kpiTightnessMad: document.getElementById('kpi-tightness-mad'),
        kpiTotalEvents: document.getElementById('kpi-total-events')
      };
    }

    bindEvents() {
      // Tab switching
      document.querySelectorAll('.nav-tab').forEach(tab => {
        tab.addEventListener('click', () => {
          document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
          document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
          tab.classList.add('active');
          const targetId = tab.getAttribute('data-target');
          const targetContent = document.getElementById(targetId);
          if (targetContent) targetContent.classList.add('active');
          this.render();
        });
      });

      // Preset selector
      if (this.dom.presetSelect) {
        this.dom.presetSelect.addEventListener('change', (e) => {
          this.loadPreset(e.target.value);
        });
      }

      // Tempo slider
      if (this.dom.sliderTempo) {
        this.dom.sliderTempo.addEventListener('input', (e) => {
          const val = parseFloat(e.target.value);
          this.setTempo(val);
        });
      }

      // Snare offset slider
      if (this.dom.sliderSnareOffset) {
        this.dom.sliderSnareOffset.addEventListener('input', (e) => {
          const val = parseFloat(e.target.value);
          this.shiftTrackOffset('snare', val);
          if (this.dom.valSnareOffset) {
            this.dom.valSnareOffset.textContent = (val >= 0 ? '+' : '') + val.toFixed(1) + ' ms';
          }
        });
      }

      // Kick offset slider
      if (this.dom.sliderKickOffset) {
        this.dom.sliderKickOffset.addEventListener('input', (e) => {
          const val = parseFloat(e.target.value);
          this.shiftTrackOffset('kick', val);
          if (this.dom.valKickOffset) {
            this.dom.valKickOffset.textContent = (val >= 0 ? '+' : '') + val.toFixed(1) + ' ms';
          }
        });
      }

      // Swing slider
      if (this.dom.sliderSwing) {
        this.dom.sliderSwing.addEventListener('input', (e) => {
          const val = parseFloat(e.target.value);
          this.setHihatSwing(val / 100.0);
          if (this.dom.valSwing) {
            this.dom.valSwing.textContent = val.toFixed(0) + '%';
          }
        });
      }

      // Playback buttons
      if (this.dom.btnPlay) {
        this.dom.btnPlay.addEventListener('click', () => this.playAudio());
      }
      if (this.dom.btnStop) {
        this.dom.btnStop.addEventListener('click', () => this.stopAudio());
      }
      if (this.dom.btnResetPreset) {
        this.dom.btnResetPreset.addEventListener('click', () => this.loadPreset(this.currentPresetId));
      }

      // Mute checkboxes
      ['kick', 'snare', 'hihat', 'bass', 'click'].forEach(role => {
        const key = 'mute' + role.charAt(0).toUpperCase() + role.slice(1);
        if (this.dom[key]) {
          this.dom[key].addEventListener('change', (e) => {
            this.audioEngine.setMute(role, e.target.checked);
          });
        }
      });

      // Export buttons
      if (this.dom.btnExportJson) {
        this.dom.btnExportJson.addEventListener('click', () => this.exportJsonReport());
      }
      if (this.dom.btnExportCsv) {
        this.dom.btnExportCsv.addEventListener('click', () => this.exportCsvTiming());
      }

      window.addEventListener('resize', () => this.render());
    }

    loadPreset(presetId) {
      const p = window.GrooveCatalog.find(item => item.id === presetId) || window.GrooveCatalog[0];
      this.currentPresetId = p.id;
      // Deep clone pattern so edits don't mutate catalog prototype
      this.presetData = JSON.parse(JSON.stringify(p));
      this.tempoBpm = this.presetData.bpm;

      // Update UI slider values
      if (this.dom.sliderTempo) {
        this.dom.sliderTempo.value = this.tempoBpm;
        if (this.dom.valTempo) this.dom.valTempo.textContent = this.tempoBpm.toFixed(0) + ' BPM';
      }

      const snareTr = this.presetData.tracks.find(t => t.role === 'snare');
      if (snareTr && this.dom.sliderSnareOffset) {
        this.dom.sliderSnareOffset.value = snareTr.nominalOffsetMs;
        if (this.dom.valSnareOffset) {
          this.dom.valSnareOffset.textContent = (snareTr.nominalOffsetMs >= 0 ? '+' : '') + snareTr.nominalOffsetMs.toFixed(1) + ' ms';
        }
      }

      const kickTr = this.presetData.tracks.find(t => t.role === 'kick');
      if (kickTr && this.dom.sliderKickOffset) {
        this.dom.sliderKickOffset.value = kickTr.nominalOffsetMs;
        if (this.dom.valKickOffset) {
          this.dom.valKickOffset.textContent = (kickTr.nominalOffsetMs >= 0 ? '+' : '') + kickTr.nominalOffsetMs.toFixed(1) + ' ms';
        }
      }

      // Load into audio engine
      this.audioEngine.loadPattern(this.presetData);

      // Recompute and render
      this.computeMetrics();
      this.render();
    }

    setTempo(bpm) {
      this.tempoBpm = bpm;
      if (this.presetData) this.presetData.bpm = bpm;
      this.audioEngine.setTempo(bpm);
      if (this.dom.valTempo) this.dom.valTempo.textContent = bpm.toFixed(0) + ' BPM';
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

      // Adjust offbeat subdivisions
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
      if (this.dom.btnPlay) this.dom.btnPlay.style.borderColor = '#00e676';
    }

    stopAudio() {
      this.audioEngine.stop();
      this.activeBeatIdx = -1;
      this.renderRasterOnly();
      if (this.dom.btnPlay) this.dom.btnPlay.style.borderColor = '';
    }

    computeMetrics() {
      if (!this.presetData) return;
      const p = this.presetData;
      const beatSec = 60.0 / p.bpm;
      const totalBeats = p.loopBars * p.beatsPerBar;

      // Generate reference beats
      const beats = [];
      for (let b = 0; b < totalBeats; b++) {
        beats.push({ time: b * beatSec, beatNumber: b });
      }

      // Generate subdivisions (16ths)
      const subdivisions = [];
      for (let b = 0; b < totalBeats; b++) {
        for (let s = 0; s < 4; s++) {
          subdivisions.push({
            time: b * beatSec + (s * 0.25) * beatSec,
            fraction: s * 0.25,
            beatIndex: b
          });
        }
      }

      // Compute microtiming for each track
      this.timingResults = {};
      let totalHits = 0;
      let allDeltas = [];

      p.tracks.forEach(tr => {
        const eventsWithTimes = tr.events.map(ev => {
          const t = ev.beatNumber * beatSec + (ev.subdivision * beatSec) + (ev.offsetMs / 1000.0);
          return { time: t, originalEvent: ev };
        });
        const res = window.GrooveEngine.computeMicrotiming(eventsWithTimes, beats, subdivisions);
        this.timingResults[tr.role] = res;
        totalHits += tr.events.length;
        allDeltas = allDeltas.concat(res.deltasMs);
      });

      // Compute swing ratio for hi-hat
      const hhTr = p.tracks.find(t => t.role === 'hihat');
      if (hhTr) {
        const hhEvents = hhTr.events.map(ev => ({
          time: ev.beatNumber * beatSec + (ev.subdivision * beatSec) + (ev.offsetMs / 1000.0)
        }));
        this.swingResult = window.GrooveEngine.computeSwingRatio(hhEvents);
      }

      // Compute relational timing (Bass vs Kick, Snare vs Hi-hat)
      const kickTr = p.tracks.find(t => t.role === 'kick');
      const snareTr = p.tracks.find(t => t.role === 'snare');
      const bassTr = p.tracks.find(t => t.role === 'bass');

      const kickEvents = kickTr ? kickTr.events.map(e => ({ time: e.beatNumber * beatSec + e.subdivision * beatSec + e.offsetMs / 1000.0 })) : [];
      const bassEvents = bassTr ? bassTr.events.map(e => ({ time: e.beatNumber * beatSec + e.subdivision * beatSec + e.offsetMs / 1000.0 })) : [];
      const snareEvents = snareTr ? snareTr.events.map(e => ({ time: e.beatNumber * beatSec + e.subdivision * beatSec + e.offsetMs / 1000.0 })) : [];
      const hhEvents = hhTr ? hhTr.events.map(e => ({ time: e.beatNumber * beatSec + e.subdivision * beatSec + e.offsetMs / 1000.0 })) : [];

      const bassVsKick = window.GrooveEngine.computeRelationalTiming(kickEvents, bassEvents);
      const snareVsHh = window.GrooveEngine.computeRelationalTiming(hhEvents, snareEvents);

      this.relationalResult = {
        bassVsKick: bassVsKick,
        snareVsHh: snareVsHh
      };

      // Compute A/B Performance Diff against robotic benchmark
      const robotPattern = window.GrooveCatalog.find(c => c.id === 'robotic-quantized-grid');
      const robotSnare = robotPattern ? robotPattern.tracks.find(t => t.role === 'snare') : null;
      const robotSnareEvents = robotSnare ? robotSnare.events.map(e => ({ time: e.beatNumber * (60.0 / 120.0) })) : [];

      this.diffResult = window.GrooveEngine.comparePerformances(robotSnareEvents, snareEvents, beats, subdivisions);

      // Update KPI cards
      this.updateKpis(allDeltas, totalHits);
    }

    updateKpis(allDeltas, totalHits) {
      if (!this.presetData) return;
      const snareTr = this.presetData.tracks.find(t => t.role === 'snare');
      const snareMed = snareTr ? snareTr.nominalOffsetMs : 0;

      if (this.dom.kpiTempo) {
        this.dom.kpiTempo.textContent = `${this.tempoBpm.toFixed(0)} BPM`;
      }
      if (this.dom.kpiSnareOffset) {
        this.dom.kpiSnareOffset.textContent = `${snareMed >= 0 ? '+' : ''}${snareMed.toFixed(1)} ms`;
      }
      if (this.dom.kpiSnareFeel) {
        let feel = 'In the Pocket';
        if (snareMed > 3.0) feel = 'Laid-Back (Drag)';
        else if (snareMed < -3.0) feel = 'Pushed (Ahead)';
        this.dom.kpiSnareFeel.textContent = feel;
      }
      if (this.dom.kpiSwingRatio && this.swingResult) {
        this.dom.kpiSwingRatio.textContent = `${this.swingResult.swingPercentage.toFixed(0)}%`;
      }
      if (this.dom.kpiBassKick && this.relationalResult && this.relationalResult.bassVsKick.medianDeltaMs !== null) {
        const bk = this.relationalResult.bassVsKick.medianDeltaMs;
        this.dom.kpiBassKick.textContent = `${bk >= 0 ? '+' : ''}${bk.toFixed(1)} ms`;
      }
      if (this.dom.kpiTightnessMad) {
        const overallMad = window.GrooveEngine.mad(allDeltas);
        this.dom.kpiTightnessMad.textContent = `${overallMad.toFixed(1)} ms`;
      }
      if (this.dom.kpiTotalEvents) {
        this.dom.kpiTotalEvents.textContent = totalHits.toString();
      }
    }

    render() {
      this.renderRasterOnly();

      // Distributions
      if (this.timingResults.kick && this.dom.distKickContainer) {
        window.GroovePlotter.renderDistribution(this.dom.distKickContainer, this.timingResults.kick.deltasMs, 'Bombo (Kick)');
      }
      if (this.timingResults.snare && this.dom.distSnareContainer) {
        window.GroovePlotter.renderDistribution(this.dom.distSnareContainer, this.timingResults.snare.deltasMs, 'Caja (Snare)');
      }
      if (this.timingResults.hihat && this.dom.distHihatContainer) {
        window.GroovePlotter.renderDistribution(this.dom.distHihatContainer, this.timingResults.hihat.deltasMs, 'Hi-Hat');
      }
      if (this.timingResults.bass && this.dom.distBassContainer) {
        window.GroovePlotter.renderDistribution(this.dom.distBassContainer, this.timingResults.bass.deltasMs, 'Bajo (Bass)');
      }

      // Swing Evolution
      if (this.swingResult && this.dom.swingPlotContainer) {
        window.GroovePlotter.renderSwingEvolution(this.dom.swingPlotContainer, this.swingResult);
      }

      // Relational List
      this.renderRelationalList();

      // Diff Comparison
      this.renderDiffComparison();
    }

    renderRasterOnly() {
      if (this.dom.rasterCanvas && this.presetData) {
        window.GroovePlotter.renderRaster(this.dom.rasterCanvas, this.presetData, this.activeBeatIdx);
      }
    }

    renderRelationalList() {
      if (!this.dom.relationalListContainer || !this.relationalResult) return;
      const bk = this.relationalResult.bassVsKick;
      const sh = this.relationalResult.snareVsHh;

      let html = '<div style="display: flex; flex-direction: column; gap: 10px;">';
      html += `
        <div class="relational-card">
          <div style="font-weight: 600; font-size: 13px; color: var(--accent-cyan);">Bajo relativo al Bombo (Bass-to-Kick)</div>
          <div style="font-family: var(--font-mono); font-size: 16px; margin: 4px 0; color: #ffffff;">
            ${bk.medianDeltaMs !== null ? `${bk.medianDeltaMs >= 0 ? '+' : ''}${bk.medianDeltaMs.toFixed(1)} ms` : 'N/A'}
          </div>
          <div style="font-size: 11px; color: var(--text-muted);">
            Dispersión MAD: ${bk.madDeltaMs !== null ? bk.madDeltaMs.toFixed(1) : 0} ms | ${bk.medianDeltaMs > 0 ? 'Bajo detrás del bombo (sensación pesada/empuje)' : 'Bajo adelante del bombo (tracción)'}
          </div>
        </div>
        <div class="relational-card">
          <div style="font-weight: 600; font-size: 13px; color: var(--accent-pink);">Caja relativa al Hi-Hat (Snare-to-HiHat)</div>
          <div style="font-family: var(--font-mono); font-size: 16px; margin: 4px 0; color: #ffffff;">
            ${sh.medianDeltaMs !== null ? `${sh.medianDeltaMs >= 0 ? '+' : ''}${sh.medianDeltaMs.toFixed(1)} ms` : 'N/A'}
          </div>
          <div style="font-size: 11px; color: var(--text-muted);">
            Dispersión MAD: ${sh.madDeltaMs !== null ? sh.madDeltaMs.toFixed(1) : 0} ms | ${sh.medianDeltaMs > 0 ? 'Caja más laid-back que el pulso de platillo' : 'Caja alineada al ataque de platillo'}
          </div>
        </div>
      `;
      html += '</div>';
      this.dom.relationalListContainer.innerHTML = html;
    }

    renderDiffComparison() {
      if (!this.dom.diffComparisonContainer || !this.diffResult) return;
      const d = this.diffResult;

      let html = `
        <div class="diff-card">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
            <span style="font-weight: 700; color: var(--accent-amber); font-size: 14px;">Comparador de Tomas: ${this.presetData.name} vs. Robot Cuantizado</span>
            <span class="badge-tightness">${d.tighterTake}</span>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px;">
            <div style="background: rgba(0,0,0,0.3); padding: 12px; border-radius: 4px;">
              <div style="font-size: 11px; color: var(--text-dim); text-transform: uppercase;">Toma Actual (Humana / Groove)</div>
              <div style="font-family: var(--font-mono); font-size: 18px; color: var(--accent-cyan); margin: 4px 0;">
                ${d.takeB.medianOffsetMs >= 0 ? '+' : ''}${d.takeB.medianOffsetMs.toFixed(1)} ms
              </div>
              <div style="font-size: 11px; color: var(--text-muted);">MAD: ${d.takeB.madOffsetMs.toFixed(1)} ms | σ: ${d.takeB.sigmaMs.toFixed(1)} ms</div>
            </div>
            <div style="background: rgba(0,0,0,0.3); padding: 12px; border-radius: 4px;">
              <div style="font-size: 11px; color: var(--text-dim); text-transform: uppercase;">Toma Referencia (Robot Grid)</div>
              <div style="font-family: var(--font-mono); font-size: 18px; color: var(--accent-green); margin: 4px 0;">0.0 ms</div>
              <div style="font-size: 11px; color: var(--text-muted);">MAD: 0.0 ms | Cuantización 100% rígida</div>
            </div>
          </div>
          <div style="margin-top: 14px; font-size: 12px; line-height: 1.6; color: var(--text-main);">
            <strong>Diagnóstico de Desempeño:</strong> La toma actual exhibe un desplazamiento mediano de <code>${d.diffMedianMs >= 0 ? '+' : ''}${d.diffMedianMs.toFixed(1)} ms</code>. Este retraso o anticipación no constituye un error de tempo métrico, sino la firma estilística orgánica del intérprete.
          </div>
        </div>
      `;
      this.dom.diffComparisonContainer.innerHTML = html;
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
          count: res.count
        });
      }
      return rep;
    }

    getSwingReport() {
      return this.swingResult || { medianRatio: 0.5, madRatio: 0, description: 'Straight' };
    }

    getRelationalReport() {
      const bk = this.relationalResult ? this.relationalResult.bassVsKick : null;
      const sh = this.relationalResult ? this.relationalResult.snareVsHh : null;
      return {
        bassKickMs: bk && bk.medianDeltaMs !== null ? bk.medianDeltaMs : 0,
        bassKickMadMs: bk && bk.madDeltaMs !== null ? bk.madDeltaMs : 0,
        snareHiHatMs: sh && sh.medianDeltaMs !== null ? sh.medianDeltaMs : 0,
        snareHiHatMadMs: sh && sh.madDeltaMs !== null ? sh.madDeltaMs : 0
      };
    }

    getDiffReport() {
      return this.diffResult || {};
    }

    getSummary() {
      const p = this.presetData;
      const snareTr = p.tracks.find(t => t.role === 'snare');
      let allDeltas = [];
      for (const role in this.timingResults) {
        allDeltas = allDeltas.concat(this.timingResults[role].deltasMs);
      }
      return {
        name: p.name,
        style: p.style,
        bpm: p.bpm,
        snareMedianMs: snareTr ? snareTr.nominalOffsetMs : 0,
        swingRatio: this.swingResult ? this.swingResult.medianRatio : 0.5,
        swingDesc: this.swingResult ? this.swingResult.description : 'Straight',
        overallMadMs: window.GrooveEngine.mad(allDeltas)
      };
    }

    generateMarkdownReport() {
      const s = this.getSummary();
      const rep = this.getTimingReport();
      const rel = this.getRelationalReport();

      return `
# Reporte Metrológico de Microtiming y Groove
**Preset / Intérprete:** ${s.name}
**Estilo Musical:** ${s.style}
**Tempo:** ${s.bpm.toFixed(1)} BPM

## 1. Desglose de Microtiming por Instrumento
${rep.map(r => `- **${r.name}:** Mediana: ${r.medianOffsetMs >= 0 ? '+' : ''}${r.medianOffsetMs.toFixed(1)} ms | MAD: ${r.madOffsetMs.toFixed(1)} ms | σ_MAD: ${r.sigmaMs.toFixed(1)} ms`).join('\n')}

## 2. Análisis de Swing y Organización Temporal
- **Swing Ratio Mediano:** ${(s.swingRatio * 100).toFixed(1)}% (${s.swingDesc})
- **Dispersión de Tightness Global (MAD):** ${s.overallMadMs.toFixed(1)} ms

## 3. Relaciones Inter-Instrumentales (Relational Timing)
- **Bajo respecto a Bombo:** ${rel.bassKickMs >= 0 ? '+' : ''}${rel.bassKickMs.toFixed(1)} ms (MAD: ${rel.bassKickMadMs.toFixed(1)} ms)
- **Caja respecto a Hi-Hat:** ${rel.snareHiHatMs >= 0 ? '+' : ''}${rel.snareHiHatMs.toFixed(1)} ms (MAD: ${rel.snareHiHatMadMs.toFixed(1)} ms)
      `.trim();
    }

    exportJsonReport() {
      const s = this.getSummary();
      const data = {
        summary: s,
        timing_breakdown: this.getTimingReport(),
        swing_analysis: this.getSwingReport(),
        relational_timing: this.getRelationalReport(),
        metadata: {
          software: 'Groovescope',
          version: '2.0.0',
          engine: 'groove-engine.js'
        }
      };
      const str = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(data, null, 2));
      const a = document.createElement('a');
      a.href = str;
      a.download = `groovescope_${this.currentPresetId}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    }

    exportCsvTiming() {
      let csv = 'track,beat_index,nominal_beat,offset_ms,phase_fraction\n';
      const p = this.presetData;
      p.tracks.forEach(tr => {
        const res = this.timingResults[tr.role];
        if (res && res.items) {
          res.items.forEach(it => {
            csv += `${tr.role},${it.subdivisionFraction.toFixed(2)},${it.refTime.toFixed(4)},${it.deltaMs.toFixed(2)},${it.phase.toFixed(4)}\n`;
          });
        }
      });
      const str = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
      const a = document.createElement('a');
      a.href = str;
      a.download = `groovescope_events_${this.currentPresetId}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    }

    initCli() {
      if (window.GrooveCli && this.dom.cliTerminal && this.dom.cliInput) {
        window.GrooveCli.init(this.dom.cliTerminal, this.dom.cliInput, this);
      }
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const app = new GrooveApp();
    app.init();
    window.grooveApp = app;
  });

})(typeof window !== 'undefined' ? window : this);
