/**
 * groove-plotter.js - High-performance Canvas and SVG visualizers for
 * microtiming multi-track raster, offset density distributions, swing evolution,
 * and relational phase alignment.
 * 
 * Part of groovescope v2.0.0
 */

(function (window) {
  'use strict';

  const GroovePlotter = {
    trackColors: {
      kick: '#ff9100',   // Amber
      snare: '#ff4081',  // Magenta / Pink
      hihat: '#00e5ff',  // Electric Cyan
      bass: '#b388ff'    // Purple
    },

    /**
     * Renders multi-track timing raster with interactive playhead
     */
    renderRaster: function (canvas, pattern, activeBeatIdx = -1) {
      if (!canvas || !pattern) return;
      const ctx = canvas.getContext('2d');
      const w = canvas.width;
      const h = canvas.height;

      ctx.clearRect(0, 0, w, h);

      // Background
      ctx.fillStyle = '#070b12';
      ctx.fillRect(0, 0, w, h);

      const tracks = pattern.tracks;
      const nTracks = tracks.length;
      const trackHeight = (h - 40) / Math.max(1, nTracks);
      const leftPad = 130;
      const rightPad = 30;
      const plotWidth = w - leftPad - rightPad;

      const totalBeats = pattern.loopBars * pattern.beatsPerBar;
      const beatWidth = plotWidth / totalBeats;

      // 1. Draw Grid Lines (Bars, Beats, Subdivisions)
      for (let b = 0; b <= totalBeats; b++) {
        const x = leftPad + b * beatWidth;
        const isBar = (b % pattern.beatsPerBar === 0);

        // Bar line
        ctx.strokeStyle = isBar ? '#334863' : '#182436';
        ctx.lineWidth = isBar ? 2 : 1;
        ctx.beginPath();
        ctx.moveTo(x, 20);
        ctx.lineTo(x, h - 20);
        ctx.stroke();

        // 16th subdivisions (subtle)
        if (b < totalBeats) {
          for (let s = 1; s < 4; s++) {
            const sx = x + (s / 4.0) * beatWidth;
            ctx.strokeStyle = '#0e1624';
            ctx.lineWidth = 1;
            ctx.setLineDash([2, 4]);
            ctx.beginPath();
            ctx.moveTo(sx, 20);
            ctx.lineTo(sx, h - 20);
            ctx.stroke();
            ctx.setLineDash([]);
          }
        }

        // Beat numbers header
        if (b < totalBeats) {
          const barNum = Math.floor(b / pattern.beatsPerBar) + 1;
          const beatInBar = (b % pattern.beatsPerBar) + 1;
          ctx.fillStyle = isBar ? '#94a3b8' : '#475569';
          ctx.font = isBar ? 'bold 11px system-ui' : '10px system-ui';
          ctx.fillText(`${barNum}.${beatInBar}`, x + 6, 15);
        }
      }

      // 2. Draw Track Lanes & Events
      tracks.forEach((tr, tIdx) => {
        const yTop = 25 + tIdx * trackHeight;
        const yCenter = yTop + trackHeight / 2;

        // Lane separator line
        ctx.strokeStyle = '#182436';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(leftPad, yTop + trackHeight);
        ctx.lineTo(w - rightPad, yTop + trackHeight);
        ctx.stroke();

        // Track Label
        ctx.fillStyle = GroovePlotter.trackColors[tr.role] || '#e2e8f0';
        ctx.font = 'bold 12px "JetBrains Mono", monospace';
        ctx.textAlign = 'right';
        ctx.fillText(tr.name, leftPad - 14, yCenter + 4);

        // Lane center baseline
        ctx.strokeStyle = '#101a28';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(leftPad, yCenter);
        ctx.lineTo(w - rightPad, yCenter);
        ctx.stroke();

        // Events
        tr.events.forEach(ev => {
          const beatPos = ev.beatNumber + ev.subdivision;
          const nominalX = leftPad + beatPos * beatWidth;

          // Convert offsetMs to pixels
          // beatSec = 60 / bpm
          const beatSec = 60.0 / pattern.bpm;
          const pxPerSec = beatWidth / beatSec;
          const actualX = nominalX + (ev.offsetMs / 1000.0) * pxPerSec;

          // Stem connecting nominal grid to actual hit
          if (Math.abs(ev.offsetMs) > 1.5) {
            ctx.strokeStyle = ev.offsetMs > 0 ? 'rgba(255, 64, 129, 0.45)' : 'rgba(0, 229, 255, 0.45)';
            ctx.lineWidth = 1;
            ctx.setLineDash([1, 2]);
            ctx.beginPath();
            ctx.moveTo(nominalX, yCenter - 10);
            ctx.lineTo(actualX, yCenter);
            ctx.stroke();
            ctx.setLineDash([]);

            // Grid reference tick
            ctx.fillStyle = '#475569';
            ctx.fillRect(nominalX - 1, yCenter - 4, 2, 8);
          }

          // Hit marker circle
          const radius = 6 + (ev.velocity || 0.8) * 4;
          let markerColor = '#00e676'; // On pocket (< 3ms)
          if (ev.offsetMs > 3.0) markerColor = '#ff4081'; // Drag / Laid back
          else if (ev.offsetMs < -3.0) markerColor = '#00e5ff'; // Push / Ahead

          ctx.fillStyle = markerColor;
          ctx.shadowColor = markerColor;
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(actualX, yCenter, radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;

          // Offset text tag
          if (Math.abs(ev.offsetMs) >= 2.0) {
            ctx.font = '9px "JetBrains Mono", monospace';
            ctx.fillStyle = markerColor;
            ctx.textAlign = 'center';
            const sign = ev.offsetMs > 0 ? '+' : '';
            ctx.fillText(`${sign}${ev.offsetMs.toFixed(0)}`, actualX, yCenter - radius - 3);
          }
        });
      });

      // 3. Playhead cursor
      if (activeBeatIdx >= 0 && activeBeatIdx < totalBeats) {
        const phX = leftPad + activeBeatIdx * beatWidth;
        ctx.fillStyle = 'rgba(255, 214, 0, 0.12)';
        ctx.fillRect(phX, 20, beatWidth, h - 40);

        ctx.strokeStyle = '#ffd600';
        ctx.lineWidth = 2;
        ctx.shadowColor = '#ffd600';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(phX, 15);
        ctx.lineTo(phX, h - 15);
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
    },

    /**
     * Renders SVG Density / Histogram of Timing Offsets (ms)
     */
    renderDistribution: function (container, deltasMs, title = 'Distribución de Microtiming') {
      if (!container) return;
      if (!deltasMs || deltasMs.length === 0) {
        container.innerHTML = '<div style="color: var(--text-dim); padding: 20px; text-align: center;">Sin datos de eventos disponibles.</div>';
        return;
      }

      const med = GrooveEngine.median(deltasMs);
      const valMad = GrooveEngine.mad(deltasMs);
      const sigma = GrooveEngine.stdDevFromMad(valMad);

      const w = container.clientWidth || 460;
      const h = 200;
      const padL = 40, padR = 20, padT = 30, padB = 30;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;

      // Range [-40ms, +40ms] or auto
      const minVal = Math.min(-30.0, Math.min(...deltasMs) - 5);
      const maxVal = Math.max(30.0, Math.max(...deltasMs) + 5);

      function mapX(val) {
        return padL + ((val - minVal) / (maxVal - minVal)) * plotW;
      }

      // 15 Bins histogram
      const numBins = 16;
      const binWidth = (maxVal - minVal) / numBins;
      const counts = new Array(numBins).fill(0);

      deltasMs.forEach(d => {
        let b = Math.floor((d - minVal) / binWidth);
        b = Math.max(0, Math.min(numBins - 1, b));
        counts[b]++;
      });

      const maxCount = Math.max(1, ...counts);
      function mapY(cnt) {
        return padT + plotH - (cnt / maxCount) * plotH;
      }

      let svg = `<svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" style="font-family: system-ui, sans-serif;">`;

      // Header title & metrics
      svg += `<text x="${padL}" y="18" fill="#ffffff" font-size="12" font-weight="bold">${title}</text>`;
      svg += `<text x="${w - padR}" y="18" fill="#00e5ff" font-size="11" text-anchor="end" font-family="'JetBrains Mono', monospace">med: ${med >= 0 ? '+' : ''}${med.toFixed(1)} ms | MAD: ${valMad.toFixed(1)} ms</text>`;

      // Zero reference line
      const zeroX = mapX(0);
      svg += `<line x1="${zeroX}" y1="${padT}" x2="${zeroX}" y2="${h - padB}" stroke="#334863" stroke-width="1.5" stroke-dasharray="3,3" />`;
      svg += `<text x="${zeroX}" y="${h - 12}" fill="#64748b" font-size="10" text-anchor="middle">0 ms</text>`;

      // MAD region band [med - mad, med + mad]
      const madL = mapX(med - valMad);
      const madR = mapX(med + valMad);
      svg += `<rect x="${madL}" y="${padT}" width="${Math.max(1, madR - madL)}" height="${plotH}" fill="rgba(0, 229, 255, 0.08)" />`;

      // Draw Histogram Bars
      for (let i = 0; i < numBins; i++) {
        const binL = mapX(minVal + i * binWidth);
        const binR = mapX(minVal + (i + 1) * binWidth);
        const barW = Math.max(1, binR - binL - 2);
        const barH = (counts[i] / maxCount) * plotH;
        const barY = padT + plotH - barH;

        const binCenterVal = minVal + (i + 0.5) * binWidth;
        let barColor = 'rgba(0, 230, 118, 0.7)';
        if (binCenterVal > 3.0) barColor = 'rgba(255, 64, 129, 0.7)';
        else if (binCenterVal < -3.0) barColor = 'rgba(0, 229, 255, 0.7)';

        svg += `<rect x="${binL}" y="${barY}" width="${barW}" height="${barH}" fill="${barColor}" rx="2" />`;
      }

      // Median vertical line
      const medX = mapX(med);
      svg += `<line x1="${medX}" y1="${padT - 4}" x2="${medX}" y2="${h - padB}" stroke="#ffd600" stroke-width="2" />`;
      svg += `<text x="${medX}" y="${padT - 8}" fill="#ffd600" font-size="10" text-anchor="middle" font-family="'JetBrains Mono', monospace">med</text>`;

      svg += '</svg>';
      container.innerHTML = svg;
    },

    /**
     * Renders SVG Swing Evolution Profile over time
     */
    renderSwingEvolution: function (container, swingData) {
      if (!container) return;
      if (!swingData || !swingData.ratios || swingData.ratios.length === 0) {
        container.innerHTML = '<div style="color: var(--text-dim); padding: 20px; text-align: center;">Sin datos de swing suficientes.</div>';
        return;
      }

      const w = container.clientWidth || 500;
      const h = 200;
      const padL = 50, padR = 20, padT = 30, padB = 30;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;

      const ratios = swingData.ratios;
      const n = ratios.length;

      // Range: 45% (0.45) to 75% (0.75)
      const minY = 0.45, maxY = 0.75;
      function mapY(r) {
        return padT + plotH - ((r - minY) / (maxY - minY)) * plotH;
      }
      function mapX(i) {
        return padL + (i / Math.max(1, n - 1)) * plotW;
      }

      let svg = `<svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" style="font-family: system-ui, sans-serif;">`;

      // Reference lines: 50% (Straight), 57% (Pocket), 66.7% (Triplet)
      const yStraight = mapY(0.50);
      const yPocket = mapY(0.57);
      const yTriplet = mapY(0.667);

      svg += `<line x1="${padL}" y1="${yStraight}" x2="${w - padR}" y2="${yStraight}" stroke="#334863" stroke-dasharray="2,3" />`;
      svg += `<text x="${padL - 6}" y="${yStraight + 3}" fill="#64748b" font-size="9" text-anchor="end">50% (Recto)</text>`;

      svg += `<line x1="${padL}" y1="${yPocket}" x2="${w - padR}" y2="${yPocket}" stroke="#00e5ff" stroke-dasharray="2,3" opacity="0.6" />`;
      svg += `<text x="${padL - 6}" y="${yPocket + 3}" fill="#00e5ff" font-size="9" text-anchor="end">57% (Pocket)</text>`;

      svg += `<line x1="${padL}" y1="${yTriplet}" x2="${w - padR}" y2="${yTriplet}" stroke="#ff4081" stroke-dasharray="2,3" opacity="0.6" />`;
      svg += `<text x="${padL - 6}" y="${yTriplet + 3}" fill="#ff4081" font-size="9" text-anchor="end">66.7% (3-illo)</text>`;

      // Draw Polyline
      let points = '';
      for (let i = 0; i < n; i++) {
        points += `${mapX(i).toFixed(1)},${mapY(ratios[i]).toFixed(1)} `;
      }

      svg += `<polyline points="${points}" fill="none" stroke="#ffd600" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />`;

      // Plot Points
      for (let i = 0; i < n; i++) {
        const px = mapX(i);
        const py = mapY(ratios[i]);
        svg += `<circle cx="${px}" cy="${py}" r="3.5" fill="#ffd600" stroke="#0a0e17" stroke-width="1.5" />`;
      }

      // Title & Median
      svg += `<text x="${padL}" y="18" fill="#ffffff" font-size="12" font-weight="bold">Evolución de Swing Ratio ($d_1 / (d_1+d_2)$)</text>`;
      svg += `<text x="${w - padR}" y="18" fill="#ffd600" font-size="11" text-anchor="end" font-family="'JetBrains Mono', monospace">Media: ${(swingData.medianRatio * 100).toFixed(1)}% | ${swingData.description}</text>`;

      svg += '</svg>';
      container.innerHTML = svg;
    }
  };

  window.GroovePlotter = GroovePlotter;
})(typeof window !== 'undefined' ? window : this);
