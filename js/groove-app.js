/**
 * groove-app.js - Application controller for the groovescope browser instrument.
 * Wires presets, Web Audio synthesis, live microtiming sliders, Canvas/SVG plates,
 * relational timing tables, A/B take comparison, and JSON/CSV export.
 *
 * Public Domain — CC0 1.0 Universal (see LICENSE).
 */

(function (window) {
  'use strict';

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

  function classifyPlacement(medianMs) {
    if (medianMs > 3.0) return { label: 'Retrasado (laid-back)', cls: 'tone-behind' };
    if (medianMs < -3.0) return { label: 'Anticipado (push)', cls: 'tone-ahead' };
    return { label: 'Sobre el pulso (pocket)', cls: 'tone-pocket' };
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
      this.populateCatalogSelects();
      this.bindEvents();
      this.loadPreset(this.currentPresetId);

      this.audioEngine.onPlayhead((beatIdx) => {
        this.activeBeatIdx = beatIdx;
        this.updatePlaybackStatus();
        this.renderRasterOnly();
      });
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
          opt.textContent = `${item.name} (${item.bpm} BPM)`;
          this.dom.presetSelect.appendChild(opt);
        });
        this.dom.presetSelect.value = this.currentPresetId;
      }

      if (this.dom.diffRefSelect) {
        this.dom.diffRefSelect.innerHTML = '';
        catalog.forEach(item => {
          const opt = document.createElement('option');
          opt.value = item.id;
          opt.textContent = `${item.name} (${item.bpm} BPM)`;
          this.dom.diffRefSelect.appendChild(opt);
        });
        this.dom.diffRefSelect.value = this.diffRefPresetId;
      }
    }

    bindEvents() {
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

      if (this.dom.presetDescription) {
        this.dom.presetDescription.textContent = `${p.style}. ${p.description}`;
      }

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
      if (!this.dom.playbackStatus || !this.presetData) return;
      if (!this.audioEngine.isPlaying) {
        this.dom.playbackStatus.textContent = 'Detenido';
        return;
      }
      if (this.activeBeatIdx >= 0) {
        const bar = Math.floor(this.activeBeatIdx / this.presetData.beatsPerBar) + 1;
        const beat = (this.activeBeatIdx % this.presetData.beatsPerBar) + 1;
        this.dom.playbackStatus.textContent = `Reproduciendo · compás ${bar}, pulso ${beat}`;
      } else {
        this.dom.playbackStatus.textContent = 'Reproduciendo…';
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
        refBpm: refPreset.bpm,
        activePresetName: this.presetData.name,
        activeBpm: this.presetData.bpm,
        trackRole: this.diffTrackRole
      });
    }

    render() {
      this.renderRasterOnly();
      this.renderTimingSummaryTable();

      if (this.timingResults.kick && this.dom.distKickContainer) {
        window.GroovePlotter.renderDistribution(
          this.dom.distKickContainer,
          this.timingResults.kick.deltasMs,
          'Bombo (Kick)'
        );
      }
      if (this.timingResults.snare && this.dom.distSnareContainer) {
        window.GroovePlotter.renderDistribution(
          this.dom.distSnareContainer,
          this.timingResults.snare.deltasMs,
          'Caja (Snare)'
        );
      }
      if (this.timingResults.hihat && this.dom.distHihatContainer) {
        window.GroovePlotter.renderDistribution(
          this.dom.distHihatContainer,
          this.timingResults.hihat.deltasMs,
          'Hi-Hat'
        );
      }
      if (this.timingResults.bass && this.dom.distBassContainer) {
        window.GroovePlotter.renderDistribution(
          this.dom.distBassContainer,
          this.timingResults.bass.deltasMs,
          'Bajo (Bass)'
        );
      }

      if (this.swingResult && this.dom.swingPlotContainer) {
        window.GroovePlotter.renderSwingEvolution(this.dom.swingPlotContainer, this.swingResult);
      }
      this.renderSwingSummary();
      this.renderRelationalTable();
      this.renderDiffComparison();
    }

    renderRasterOnly() {
      if (this.dom.rasterCanvas && this.presetData) {
        window.GroovePlotter.renderRaster(this.dom.rasterCanvas, this.presetData, this.activeBeatIdx);
      }
    }

    renderTimingSummaryTable() {
      if (!this.dom.timingSummaryBody || !this.presetData) return;

      const rows = this.presetData.tracks.map(tr => {
        const res = this.timingResults[tr.role];
        if (!res) return '';
        const placement = classifyPlacement(res.medianOffsetMs);
        return `
          <tr>
            <td>${tr.name}</td>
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
        this.dom.timingSummaryFoot.innerHTML = `
          <tr>
            <th>Conjunto (${this.tempoBpm.toFixed(0)} BPM, ${this.globalStats.beatMs.toFixed(0)} ms/pulso)</th>
            <th class="num">${this.globalStats.totalHits}</th>
            <th class="num">—</th>
            <th class="num">${this.globalStats.overallMadMs.toFixed(1)}</th>
            <th class="num">${window.GrooveEngine.stdDevFromMad(this.globalStats.overallMadMs).toFixed(1)}</th>
            <th class="num">—</th>
            <th>Swing Hi-Hat: ${swPct}</th>
          </tr>
        `;
      }
    }

    renderRelationalTable() {
      if (!this.dom.relationalListContainer || !this.relationalResult) return;
      const beatMs = this.relationalResult.beatMs;
      const pairs = [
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
              <td class="muted">Sin pares dentro de ±120 ms</td>
            </tr>
          `;
        }
        const phase = beatMs > 0 ? (r.medianDeltaMs / beatMs) : 0;
        const tone = classifyPlacement(r.medianDeltaMs);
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

      this.dom.relationalListContainer.innerHTML = `
        <table class="data-table">
          <thead>
            <tr>
              <th>Relación inter-instrumental</th>
              <th class="num">Pares (n)</th>
              <th class="num">Mediana Δt (ms)</th>
              <th class="num">MAD (ms)</th>
              <th class="num">Fase relativa (φ)</th>
              <th>Lectura descriptiva</th>
            </tr>
          </thead>
          <tbody>${bodyHtml}</tbody>
        </table>
      `;
    }

    renderSwingSummary() {
      if (!this.dom.swingSummaryLine || !this.swingResult) return;
      const s = this.swingResult;
      this.dom.swingSummaryLine.textContent =
        `Mediana de swing en Hi-Hat: ${(s.medianRatio * 100).toFixed(1)}% ` +
        `(MAD ${(s.madRatio * 100).toFixed(2)}%, ${s.ratios.length} pares) — ${s.description}.`;
    }

    renderDiffComparison() {
      if (!this.dom.diffComparisonContainer || !this.diffResult) return;
      const d = this.diffResult;
      const trackLabels = {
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

      this.dom.diffComparisonContainer.innerHTML = `
        <table class="data-table">
          <thead>
            <tr>
              <th>Métrica — ${trackLabel}</th>
              <th class="num">Toma A · Referencia</th>
              <th class="num">Toma B · Activa</th>
              <th class="num">Diferencia (B − A)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Patrón y tempo local</td>
              <td class="num">${d.refBpm.toFixed(0)} BPM (${beatMsA.toFixed(0)} ms)</td>
              <td class="num">${d.activeBpm.toFixed(0)} BPM (${beatMsB.toFixed(0)} ms)</td>
              <td class="num">${fmtSigned(d.activeBpm - d.refBpm, 0, 'BPM')}</td>
            </tr>
            <tr>
              <td>Eventos comparados (n)</td>
              <td class="num">${d.takeA.count}</td>
              <td class="num">${d.takeB.count}</td>
              <td class="num">${fmtSigned(d.takeB.count - d.takeA.count, 0)}</td>
            </tr>
            <tr>
              <td>Mediana de desfase Δt (ms)</td>
              <td class="num">${fmtSigned(d.takeA.medianOffsetMs, 1)}</td>
              <td class="num">${fmtSigned(d.takeB.medianOffsetMs, 1)}</td>
              <td class="num">${fmtSigned(d.diffMedianMs, 1)}</td>
            </tr>
            <tr>
              <td>Fase normalizada mediana φ (Δt / T<sub>beat</sub>)</td>
              <td class="num">${fmtSigned(d.takeA.medianPhase, 3)}</td>
              <td class="num">${fmtSigned(d.takeB.medianPhase, 3)}</td>
              <td class="num">${fmtSigned(d.diffMedianPhase, 3)}</td>
            </tr>
            <tr>
              <td>Dispersión MAD (ms)</td>
              <td class="num">${fmtUnsigned(d.takeA.madOffsetMs, 1)}</td>
              <td class="num">${fmtUnsigned(d.takeB.madOffsetMs, 1)}</td>
              <td class="num">${fmtSigned(d.diffMadMs, 1)}</td>
            </tr>
            <tr>
              <td>Escala equivalente σ<sub>MAD</sub> (ms)</td>
              <td class="num">${fmtUnsigned(d.takeA.sigmaMs, 1)}</td>
              <td class="num">${fmtUnsigned(d.takeB.sigmaMs, 1)}</td>
              <td class="num">${fmtSigned(d.takeB.sigmaMs - d.takeA.sigmaMs, 1)}</td>
            </tr>
          </tbody>
        </table>
        <p class="table-note">
          <strong>Observación (${d.refPresetName} vs. ${d.activePresetName}):</strong>
          ${d.tighterTake} (razón MAD<sub>B</sub>/MAD<sub>A</sub>: <code>${ratioStr}</code>).
          La diferencia de posición mediana es <code>${fmtSigned(d.diffMedianMs, 1, 'ms')}</code>
          (<code>${fmtSigned(d.diffMedianPhase, 3)}</code> de pulso). Cada toma se evalúa sobre su
          propia cuadrícula local; ni el desplazamiento ni la dispersión representan error de tempo.
        </p>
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
      return this.swingResult || { medianRatio: 0.5, madRatio: 0, description: 'Binario recto (≈ 50:50)' };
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
        name: p.name,
        style: p.style,
        bpm: p.bpm,
        snareMedianMs: snareRes ? snareRes.medianOffsetMs : 0,
        snareMedianPhase: snareRes ? snareRes.medianPhase : 0,
        swingRatio: this.swingResult ? this.swingResult.medianRatio : 0.5,
        swingDesc: this.swingResult ? this.swingResult.description : 'Binario recto (≈ 50:50)',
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
