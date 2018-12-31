/**
 * groove-plotter.js - Crisp Canvas 2D and SVG visualizers that read live
 * theme tokens from CSS custom properties (classic light & dark modes).
 *
 * Public Domain — CC0 1.0 Universal (see LICENSE).
 */

(function (window) {
  'use strict';

  function getThemeInk() {
    const styles = window.getComputedStyle(document.documentElement);
    const read = (name, fallback) => {
      const val = styles.getPropertyValue(name);
      return val ? val.trim() : fallback;
    };
    return {
      paper: read('--bg-plate', '#ffffff'),
      frame: read('--rule-light', '#cccccc'),
      text: read('--ink-main', '#000000'),
      muted: read('--ink-muted', '#444444'),
      faint: read('--ink-quiet', '#666666'),
      barLine: read('--rule-mid', '#707070'),
      beatLine: read('--rule-light', '#cccccc'),
      subLine: read('--plot-sub-line', '#e6e6e6'),
      laneRule: read('--rule-faint', '#e4e4e4'),
      laneCenter: read('--plot-lane-center', '#dcdcdc'),
      ahead: read('--ink-ahead', '#0047ab'),
      pocket: read('--ink-pocket', '#1b6e35'),
      behind: read('--ink-behind', '#b00020'),
      accent: read('--ink-accent', '#000000'),
      madBand: read('--plot-mad-band', 'rgba(0, 0, 0, 0.08)'),
      playBand: read('--plot-play-band', 'rgba(0, 0, 0, 0.08)')
    };
  }

  function classifyColor(offsetMs, ink) {
    if (offsetMs > 3.0) return ink.behind;
    if (offsetMs < -3.0) return ink.ahead;
    return ink.pocket;
  }

  function escapeXml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const GroovePlotter = {
    /**
     * Renders HiDPI multi-track microtiming raster on Canvas 2D.
     */
    renderRaster: function (canvas, pattern, activeBeatIdx = -1, lang = 'es') {
      if (!canvas || !pattern) return;
      const INK = getThemeInk();

      const parentW = canvas.parentElement ? canvas.parentElement.clientWidth : 880;
      const cssW = Math.max(540, parentW);
      const cssH = 330;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.style.width = cssW + 'px';
      canvas.style.height = cssH + 'px';
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);

      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);

      // Paper background
      ctx.fillStyle = INK.paper;
      ctx.fillRect(0, 0, cssW, cssH);

      const tracks = pattern.tracks || [];
      const nTracks = Math.max(1, tracks.length);

      // Measure longest track label so it never clips
      ctx.font = 'bold 12px Georgia, "Palatino Linotype", serif';
      let maxLabelW = 0;
      const getTrackLabel = (tr) => (lang === 'en' && tr.nameEn) ? tr.nameEn : tr.name;
      tracks.forEach(tr => {
        const w = ctx.measureText(getTrackLabel(tr)).width;
        if (w > maxLabelW) maxLabelW = w;
      });

      const leftPad = Math.max(150, Math.ceil(maxLabelW + 28));
      const rightPad = 24;
      const topPad = 32;
      const bottomPad = 34;
      const plotW = cssW - leftPad - rightPad;
      const plotH = cssH - topPad - bottomPad;
      const trackHeight = plotH / nTracks;

      const leadInPad = 18;
      const innerW = plotW - leadInPad - 12;
      const totalBeats = pattern.loopBars * pattern.beatsPerBar;
      const beatWidth = innerW / totalBeats;
      const beatSec = 60.0 / pattern.bpm;
      const pxPerSec = beatWidth / beatSec;

      // Subtle outer plot border
      ctx.strokeStyle = INK.frame;
      ctx.lineWidth = 1;
      ctx.strokeRect(leftPad, topPad, plotW, plotH);

      // 1. Playhead band (drawn behind notes)
      if (activeBeatIdx >= 0 && activeBeatIdx < totalBeats) {
        const phX = leftPad + leadInPad + activeBeatIdx * beatWidth;
        ctx.fillStyle = INK.playBand;
        ctx.fillRect(phX, topPad, beatWidth, plotH);
      }

      // 2. Vertical Grid Lines (Bars, Beats, 16th Subdivisions)
      for (let b = 0; b <= totalBeats; b++) {
        const x = leftPad + leadInPad + b * beatWidth;
        const isBar = (b % pattern.beatsPerBar === 0);

        ctx.strokeStyle = isBar ? INK.barLine : INK.beatLine;
        ctx.lineWidth = isBar ? 1.5 : 1;
        ctx.beginPath();
        ctx.moveTo(x, topPad);
        ctx.lineTo(x, topPad + plotH);
        ctx.stroke();

        // 16th subdivisions
        if (b < totalBeats) {
          ctx.strokeStyle = INK.subLine;
          ctx.lineWidth = 1;
          ctx.setLineDash([2, 3]);
          for (let s = 1; s < 4; s++) {
            const sx = x + (s / 4.0) * beatWidth;
            ctx.beginPath();
            ctx.moveTo(sx, topPad);
            ctx.lineTo(sx, topPad + plotH);
            ctx.stroke();
          }
          ctx.setLineDash([]);
        }

        // Top bar.beat header
        if (b < totalBeats) {
          const barNum = Math.floor(b / pattern.beatsPerBar) + 1;
          const beatInBar = (b % pattern.beatsPerBar) + 1;
          ctx.fillStyle = isBar ? INK.text : INK.muted;
          ctx.font = isBar
            ? 'bold 11px "Liberation Mono", "DejaVu Sans Mono", "Courier New", monospace'
            : '10.5px "Liberation Mono", "DejaVu Sans Mono", "Courier New", monospace';
          ctx.textAlign = 'left';
          ctx.fillText(`${barNum}.${beatInBar}`, x + 4, topPad - 9);
        }

        // Bottom time scale (seconds) every 2 beats
        if (b % 2 === 0) {
          const sec = b * beatSec;
          ctx.fillStyle = INK.muted;
          ctx.font = '10px "Liberation Mono", "DejaVu Sans Mono", "Courier New", monospace';
          ctx.textAlign = b === totalBeats ? 'right' : 'center';
          ctx.fillText(`${sec.toFixed(2)} s`, x, topPad + plotH + 17);
        }
      }

      // 3. Track Lanes and Onset Events
      tracks.forEach((tr, tIdx) => {
        const yTop = topPad + tIdx * trackHeight;
        const yCenter = yTop + trackHeight / 2;

        // Lane divider
        if (tIdx > 0) {
          ctx.strokeStyle = INK.laneRule;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(leftPad, yTop);
          ctx.lineTo(leftPad + plotW, yTop);
          ctx.stroke();
        }

        // Center reference staff line
        ctx.strokeStyle = INK.laneCenter;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(leftPad, yCenter);
        ctx.lineTo(leftPad + plotW, yCenter);
        ctx.stroke();

        // Track name on left margin
        ctx.fillStyle = INK.text;
        ctx.font = 'bold 12px Georgia, "Palatino Linotype", serif';
        ctx.textAlign = 'right';
        ctx.fillText(getTrackLabel(tr), leftPad - 12, yCenter + 4);

        let lastLabelX = -1000;

        tr.events.forEach(ev => {
          const beatPos = ev.beatNumber + ev.subdivision;
          const nominalX = leftPad + leadInPad + beatPos * beatWidth;
          const actualX = Math.max(
            leftPad + 5,
            Math.min(leftPad + plotW - 5, nominalX + (ev.offsetMs / 1000.0) * pxPerSec)
          );

          const markerColor = classifyColor(ev.offsetMs, INK);

          // Nominal grid crosshair & displacement vector
          if (Math.abs(ev.offsetMs) > 1.0) {
            ctx.strokeStyle = INK.faint;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(nominalX, yCenter - 7);
            ctx.lineTo(nominalX, yCenter + 7);
            ctx.stroke();

            ctx.strokeStyle = markerColor;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(nominalX, yCenter);
            ctx.lineTo(actualX, yCenter);
            ctx.stroke();
          }

          // Hit dot
          const radius = 4.2 + (ev.velocity || 0.8) * 2.4;
          ctx.fillStyle = markerColor;
          ctx.beginPath();
          ctx.arc(actualX, yCenter, radius, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = INK.paper;
          ctx.lineWidth = 1.2;
          ctx.stroke();

          // Numeric offset annotation (skip if too close to previous label)
          if (Math.abs(ev.offsetMs) >= 2.0 && (actualX - lastLabelX) > 22) {
            ctx.font = '10px "Liberation Mono", "DejaVu Sans Mono", "Courier New", monospace';
            ctx.fillStyle = markerColor;
            ctx.textAlign = 'center';
            const sign = ev.offsetMs > 0 ? '+' : '';
            ctx.fillText(`${sign}${ev.offsetMs.toFixed(0)}`, actualX, yCenter - radius - 5);
            lastLabelX = actualX;
          }
        });
      });

      // 4. Playhead line on top
      if (activeBeatIdx >= 0 && activeBeatIdx < totalBeats) {
        const phX = leftPad + leadInPad + activeBeatIdx * beatWidth;
        ctx.strokeStyle = INK.accent;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(phX, topPad - 4);
        ctx.lineTo(phX, topPad + plotH + 4);
        ctx.stroke();
      }
    },

    /**
     * Renders SVG microtiming offset histogram (ms) with median & MAD band.
     */
    renderDistribution: function (container, deltasMs, title = 'Distribución', lang = 'es') {
      if (!container) return;
      if (!deltasMs || deltasMs.length === 0) {
        const emptyMsg = lang === 'en'
          ? 'No events recorded on this track.'
          : 'Sin eventos registrados en esta pista.';
        container.innerHTML = `<p class="plot-empty">${emptyMsg}</p>`;
        return;
      }

      const INK = getThemeInk();
      const med = window.GrooveEngine.median(deltasMs);
      const valMad = window.GrooveEngine.mad(deltasMs);

      const w = Math.max(360, container.clientWidth || 440);
      const h = 216;
      const padL = 36;
      const padR = 18;
      const padT = 44;
      const padB = 34;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;

      const rawMin = Math.min(...deltasMs);
      const rawMax = Math.max(...deltasMs);
      const minVal = Math.floor(Math.min(-30, rawMin - 6) / 5) * 5;
      const maxVal = Math.ceil(Math.max(30, rawMax + 6) / 5) * 5;

      function mapX(val) {
        return padL + ((val - minVal) / (maxVal - minVal)) * plotW;
      }

      const numBins = 18;
      const binWidth = (maxVal - minVal) / numBins;
      const counts = new Array(numBins).fill(0);

      deltasMs.forEach(d => {
        let b = Math.floor((d - minVal) / binWidth);
        b = Math.max(0, Math.min(numBins - 1, b));
        counts[b]++;
      });

      const maxCount = Math.max(1, ...counts);

      const monoFont = "'Liberation Mono', 'DejaVu Sans Mono', 'Courier New', monospace";
      const serifFont = "Georgia, 'Palatino Linotype', serif";

      let svg = `<svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" role="img" aria-label="${escapeXml(title)}">`;
      svg += `<rect x="0" y="0" width="${w}" height="${h}" fill="${INK.paper}" />`;

      // Header row
      svg += `<text x="${padL}" y="18" fill="${INK.text}" font-size="13" font-weight="bold" font-family="${serifFont}">${escapeXml(title)}</text>`;
      const medSign = med >= 0 ? '+' : '';
      svg += `<text x="${w - padR}" y="18" fill="${INK.muted}" font-size="10.5" text-anchor="end" font-family="${monoFont}">med ${medSign}${med.toFixed(1)} ms · MAD ${valMad.toFixed(1)} ms</text>`;

      // Plot frame
      svg += `<rect x="${padL}" y="${padT}" width="${plotW}" height="${plotH}" fill="none" stroke="${INK.frame}" stroke-width="1" />`;

      // MAD shaded band [med - MAD, med + MAD]
      const madL = Math.max(padL, mapX(med - valMad));
      const madR = Math.min(padL + plotW, mapX(med + valMad));
      if (madR > madL) {
        svg += `<rect x="${madL.toFixed(1)}" y="${padT}" width="${(madR - madL).toFixed(1)}" height="${plotH}" fill="${INK.madBand}" />`;
      }

      // Zero reference line
      const zeroX = mapX(0);
      svg += `<line x1="${zeroX.toFixed(1)}" y1="${padT}" x2="${zeroX.toFixed(1)}" y2="${padT + plotH}" stroke="${INK.barLine}" stroke-width="1.2" stroke-dasharray="3,3" />`;

      // Histogram bars
      for (let i = 0; i < numBins; i++) {
        if (counts[i] === 0) continue;
        const binL = mapX(minVal + i * binWidth);
        const binR = mapX(minVal + (i + 1) * binWidth);
        const barW = Math.max(2, binR - binL - 2);
        const barH = (counts[i] / maxCount) * (plotH - 6);
        const barY = padT + plotH - barH;
        const binCenterVal = minVal + (i + 0.5) * binWidth;
        const barColor = classifyColor(binCenterVal, INK);

        svg += `<rect x="${(binL + 1).toFixed(1)}" y="${barY.toFixed(1)}" width="${barW.toFixed(1)}" height="${barH.toFixed(1)}" fill="${barColor}" fill-opacity="0.82" />`;
      }

      // Median line
      const medX = mapX(med);
      svg += `<line x1="${medX.toFixed(1)}" y1="${padT - 3}" x2="${medX.toFixed(1)}" y2="${padT + plotH}" stroke="${INK.accent}" stroke-width="2" />`;
      const medLabelAnchor = medX > (w - padR - 26) ? 'end' : (medX < (padL + 26) ? 'start' : 'middle');
      svg += `<text x="${medX.toFixed(1)}" y="${padT - 7}" fill="${INK.accent}" font-size="10" font-weight="bold" text-anchor="${medLabelAnchor}" font-family="${monoFont}">med</text>`;

      // X-axis ticks (min, mid-neg, 0, mid-pos, max)
      const ticks = [minVal, Math.round(minVal / 2), 0, Math.round(maxVal / 2), maxVal];
      const drawnTicks = new Set();
      ticks.forEach(tv => {
        if (drawnTicks.has(tv)) return;
        drawnTicks.add(tv);
        const tx = mapX(tv);
        svg += `<line x1="${tx.toFixed(1)}" y1="${padT + plotH}" x2="${tx.toFixed(1)}" y2="${padT + plotH + 4}" stroke="${INK.muted}" stroke-width="1" />`;
        const lbl = tv > 0 ? `+${tv}` : `${tv}`;
        svg += `<text x="${tx.toFixed(1)}" y="${padT + plotH + 17}" fill="${INK.muted}" font-size="10" text-anchor="middle" font-family="${monoFont}">${lbl}</text>`;
      });

      // Units label on far right of X axis
      svg += `<text x="${w - padR}" y="${h - 4}" fill="${INK.faint}" font-size="9.5" text-anchor="end" font-family="${monoFont}">Δt (ms)</text>`;

      // Y-axis max count tick
      svg += `<text x="${padL - 6}" y="${padT + 10}" fill="${INK.muted}" font-size="10" text-anchor="end" font-family="${monoFont}">${maxCount}</text>`;
      svg += `<text x="${padL - 6}" y="${padT + plotH}" fill="${INK.muted}" font-size="10" text-anchor="end" font-family="${monoFont}">0</text>`;

      svg += '</svg>';
      container.innerHTML = svg;
    },

    /**
     * Renders SVG swing ratio evolution r = d1 / (d1 + d2) across subdivision pairs.
     */
    renderSwingEvolution: function (container, swingData, lang = 'es') {
      if (!container) return;
      const isEn = lang === 'en';
      if (!swingData || !swingData.ratios || swingData.ratios.length === 0) {
        const emptyMsg = isEn
          ? 'Not enough subdivision pairs to estimate swing.'
          : 'Sin pares suficientes de subdivisiones para estimar swing.';
        container.innerHTML = `<p class="plot-empty">${emptyMsg}</p>`;
        return;
      }

      const INK = getThemeInk();
      const w = Math.max(460, container.clientWidth || 720);
      const h = 230;
      const padL = 104;
      const padR = 24;
      const padT = 36;
      const padB = 38;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;

      const ratios = swingData.ratios;
      const n = ratios.length;

      const minY = 0.45;
      const maxY = 0.75;
      function mapY(r) {
        const clamped = Math.max(minY, Math.min(maxY, r));
        return padT + plotH - ((clamped - minY) / (maxY - minY)) * plotH;
      }
      function mapX(i) {
        return n === 1 ? (padL + plotW / 2) : (padL + (i / (n - 1)) * plotW);
      }

      const monoFont = "'Liberation Mono', 'DejaVu Sans Mono', 'Courier New', monospace";
      const serifFont = "Georgia, 'Palatino Linotype', serif";

      const ariaLabel = isEn ? 'Swing ratio evolution' : 'Evolución del ratio de swing';
      const headerTitle = isEn
        ? 'Swing ratio per pair — r = d₁ / (d₁ + d₂)'
        : 'Ratio de swing por par — r = d₁ / (d₁ + d₂)';
      const medLabel = isEn ? 'Median' : 'Mediana';
      let svg = `<svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" role="img" aria-label="${ariaLabel}">`;
      svg += `<rect x="0" y="0" width="${w}" height="${h}" fill="${INK.paper}" />`;

      // Header
      svg += `<text x="${padL}" y="20" fill="${INK.text}" font-size="13" font-weight="bold" font-family="${serifFont}">${headerTitle}</text>`;
      svg += `<text x="${w - padR}" y="20" fill="${INK.muted}" font-size="10.5" text-anchor="end" font-family="${monoFont}">${medLabel}: ${(swingData.medianRatio * 100).toFixed(1)}% · MAD: ${(swingData.madRatio * 100).toFixed(2)}%</text>`;

      // Frame
      svg += `<rect x="${padL}" y="${padT}" width="${plotW}" height="${plotH}" fill="none" stroke="${INK.frame}" stroke-width="1" />`;

      // Reference horizontal lines
      const refs = [
        { val: 0.50, label: isEn ? '50.0% straight' : '50.0% recto', color: INK.barLine },
        { val: 0.57, label: '57.0% pocket', color: INK.ahead },
        { val: 0.667, label: isEn ? '66.7% triplet' : '66.7% tresillo', color: INK.behind }
      ];

      refs.forEach(ref => {
        const ry = mapY(ref.val);
        svg += `<line x1="${padL}" y1="${ry.toFixed(1)}" x2="${padL + plotW}" y2="${ry.toFixed(1)}" stroke="${ref.color}" stroke-width="1" stroke-dasharray="3,3" stroke-opacity="0.65" />`;
        svg += `<text x="${padL - 8}" y="${(ry + 3.5).toFixed(1)}" fill="${ref.color}" font-size="10" text-anchor="end" font-family="${monoFont}">${ref.label}</text>`;
      });

      // Median dashed rule
      const yMed = mapY(swingData.medianRatio);
      svg += `<line x1="${padL}" y1="${yMed.toFixed(1)}" x2="${padL + plotW}" y2="${yMed.toFixed(1)}" stroke="${INK.accent}" stroke-width="1.4" />`;

      // Polyline
      let points = '';
      for (let i = 0; i < n; i++) {
        points += `${mapX(i).toFixed(1)},${mapY(ratios[i]).toFixed(1)} `;
      }
      svg += `<polyline points="${points.trim()}" fill="none" stroke="${INK.text}" stroke-width="1.8" stroke-linejoin="round" />`;

      // Points & X-axis indices
      for (let i = 0; i < n; i++) {
        const px = mapX(i);
        const py = mapY(ratios[i]);
        svg += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="3.6" fill="${INK.behind}" stroke="${INK.paper}" stroke-width="1.3" />`;
        svg += `<text x="${px.toFixed(1)}" y="${padT + plotH + 16}" fill="${INK.muted}" font-size="10" text-anchor="middle" font-family="${monoFont}">${i + 1}</text>`;
      }

      const xAxisTitle = isEn
        ? 'Consecutive subdivision pair in loop (Hi-Hat)'
        : 'Par consecutivo de subdivisiones en el ciclo (Hi-Hat)';
      svg += `<text x="${(padL + plotW / 2).toFixed(1)}" y="${h - 6}" fill="${INK.muted}" font-size="10.5" text-anchor="middle" font-family="${serifFont}">${xAxisTitle}</text>`;

      svg += '</svg>';
      container.innerHTML = svg;
    }
  };

  window.GroovePlotter = GroovePlotter;
})(typeof window !== 'undefined' ? window : this);
