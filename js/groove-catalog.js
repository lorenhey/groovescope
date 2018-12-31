/**
 * groove-catalog.js - Synthetic rhythmic patterns representing documented
 * microtiming profiles, swing ratios, and inter-instrumental offsets.
 *
 * Public Domain — CC0 1.0 Universal (see LICENSE).
 */

(function (window) {
  'use strict';

  const GrooveCatalog = [
    {
      id: 'j-dilla-drunken-pocket',
      name: 'J Dilla / Questlove — Pocket arrastrado',
      nameEn: 'J Dilla / Questlove — Laid-back pocket',
      style: 'Neo-Soul / Hip-Hop (92 BPM)',
      styleEn: 'Neo-Soul / Hip-Hop (92 BPM)',
      bpm: 92.0,
      loopBars: 2,
      beatsPerBar: 4,
      description: 'Patrón sintético con caja desplazada detrás del pulso (+24.5 ms nominales), bombo levemente anticipado (-6 ms), bajo detrás del bombo (+11 ms) y hi-hat con swing fluctuante entre 58% y 61%.',
      descriptionEn: 'Synthetic pattern with snare shifted behind the beat (+24.5 ms nominal), kick slightly ahead (-6 ms), bass behind kick (+11 ms), and hi-hat with fluctuating swing between 58% and 61%.',
      tracks: [
        {
          role: 'kick',
          name: 'Bombo (Kick)',
          nameEn: 'Kick',
          nominalOffsetMs: -6.0,
          jitterMadMs: 2.8,
          events: [
            { beatIndexInLoop: 0, beatNumber: 0, subdivision: 0.0, offsetMs: -5.5, velocity: 0.95 },
            { beatIndexInLoop: 2, beatNumber: 2, subdivision: 0.5, offsetMs: -7.2, velocity: 0.88 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.0, offsetMs: -6.0, velocity: 0.92 },
            { beatIndexInLoop: 5, beatNumber: 5, subdivision: 0.75, offsetMs: -4.8, velocity: 0.82 },
            { beatIndexInLoop: 6, beatNumber: 6, subdivision: 0.5, offsetMs: -6.5, velocity: 0.89 }
          ]
        },
        {
          role: 'snare',
          name: 'Caja (Snare)',
          nameEn: 'Snare',
          nominalOffsetMs: 24.5,
          jitterMadMs: 4.2,
          events: [
            { beatIndexInLoop: 1, beatNumber: 1, subdivision: 0.0, offsetMs: 23.8, velocity: 0.9 },
            { beatIndexInLoop: 3, beatNumber: 3, subdivision: 0.0, offsetMs: 26.1, velocity: 0.92 },
            { beatIndexInLoop: 5, beatNumber: 5, subdivision: 0.0, offsetMs: 24.0, velocity: 0.88 },
            { beatIndexInLoop: 7, beatNumber: 7, subdivision: 0.0, offsetMs: 25.2, velocity: 0.94 }
          ]
        },
        {
          role: 'hihat',
          name: 'Hi-Hat (Swing)',
          nameEn: 'Hi-Hat (Swing)',
          nominalOffsetMs: 3.0,
          jitterMadMs: 3.5,
          events: [
            { beatIndexInLoop: 0, beatNumber: 0, subdivision: 0.0, offsetMs: 0.0, velocity: 0.75 },
            { beatIndexInLoop: 0, beatNumber: 0, subdivision: 0.58, offsetMs: 2.5, velocity: 0.5 },
            { beatIndexInLoop: 1, beatNumber: 1, subdivision: 0.0, offsetMs: 0.5, velocity: 0.7 },
            { beatIndexInLoop: 1, beatNumber: 1, subdivision: 0.60, offsetMs: 3.1, velocity: 0.52 },
            { beatIndexInLoop: 2, beatNumber: 2, subdivision: 0.0, offsetMs: -1.0, velocity: 0.72 },
            { beatIndexInLoop: 2, beatNumber: 2, subdivision: 0.59, offsetMs: 4.0, velocity: 0.48 },
            { beatIndexInLoop: 3, beatNumber: 3, subdivision: 0.0, offsetMs: 0.8, velocity: 0.76 },
            { beatIndexInLoop: 3, beatNumber: 3, subdivision: 0.61, offsetMs: 3.5, velocity: 0.55 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.0, offsetMs: 0.0, velocity: 0.74 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.58, offsetMs: 2.8, velocity: 0.51 },
            { beatIndexInLoop: 5, beatNumber: 5, subdivision: 0.0, offsetMs: 0.5, velocity: 0.71 },
            { beatIndexInLoop: 5, beatNumber: 5, subdivision: 0.60, offsetMs: 3.2, velocity: 0.53 },
            { beatIndexInLoop: 6, beatNumber: 6, subdivision: 0.0, offsetMs: -0.5, velocity: 0.73 },
            { beatIndexInLoop: 6, beatNumber: 6, subdivision: 0.59, offsetMs: 3.8, velocity: 0.49 },
            { beatIndexInLoop: 7, beatNumber: 7, subdivision: 0.0, offsetMs: 1.0, velocity: 0.77 },
            { beatIndexInLoop: 7, beatNumber: 7, subdivision: 0.61, offsetMs: 4.1, velocity: 0.56 }
          ]
        },
        {
          role: 'bass',
          name: 'Bajo (Sub-Bass)',
          nameEn: 'Bass (Sub-Bass)',
          nominalOffsetMs: 11.0,
          jitterMadMs: 3.0,
          events: [
            { beatIndexInLoop: 0, beatNumber: 0, subdivision: 0.0, offsetMs: 10.5, pitch: 46.2, velocity: 0.85 },
            { beatIndexInLoop: 2, beatNumber: 2, subdivision: 0.5, offsetMs: 12.0, pitch: 46.2, velocity: 0.8 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.0, offsetMs: 11.2, pitch: 41.2, velocity: 0.88 },
            { beatIndexInLoop: 6, beatNumber: 6, subdivision: 0.5, offsetMs: 10.8, pitch: 51.9, velocity: 0.82 }
          ]
        }
      ]
    },
    {
      id: 'clyde-stubblefield-funky-drummer',
      name: 'Clyde Stubblefield — Funky Drummer',
      nameEn: 'Clyde Stubblefield — Funky Drummer',
      style: 'Funk clásico (98 BPM)',
      styleEn: 'Classic Funk (98 BPM)',
      bpm: 98.0,
      loopBars: 2,
      beatsPerBar: 4,
      description: 'Modelo de patrón funk ajustado: bombo próximo al pulso (+1.5 ms), caja en backbeat con retardo acotado (+5.8 ms) y notas fantasma en semicorcheas, hi-hat con swing sutil al 54:46.',
      descriptionEn: 'Tight funk pattern model: kick close to the pulse (+1.5 ms), backbeat snare with controlled delay (+5.8 ms) and 16th-note ghost notes, hi-hat with subtle 54:46 swing.',
      tracks: [
        {
          role: 'kick',
          name: 'Bombo (Kick)',
          nameEn: 'Kick',
          nominalOffsetMs: 1.5,
          jitterMadMs: 1.2,
          events: [
            { beatIndexInLoop: 0, beatNumber: 0, subdivision: 0.0, offsetMs: 1.2, velocity: 0.95 },
            { beatIndexInLoop: 1, beatNumber: 1, subdivision: 0.5, offsetMs: 1.8, velocity: 0.82 },
            { beatIndexInLoop: 2, beatNumber: 2, subdivision: 0.75, offsetMs: 1.5, velocity: 0.78 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.0, offsetMs: 1.4, velocity: 0.94 },
            { beatIndexInLoop: 5, beatNumber: 5, subdivision: 0.5, offsetMs: 1.9, velocity: 0.83 },
            { beatIndexInLoop: 6, beatNumber: 6, subdivision: 0.75, offsetMs: 1.3, velocity: 0.79 }
          ]
        },
        {
          role: 'snare',
          name: 'Caja y ghost notes',
          nameEn: 'Snare & ghost notes',
          nominalOffsetMs: 5.8,
          jitterMadMs: 2.1,
          events: [
            { beatIndexInLoop: 1, beatNumber: 1, subdivision: 0.0, offsetMs: 5.5, velocity: 0.92 },
            { beatIndexInLoop: 1, beatNumber: 1, subdivision: 0.75, offsetMs: 7.0, velocity: 0.35 },
            { beatIndexInLoop: 2, beatNumber: 2, subdivision: 0.25, offsetMs: 6.2, velocity: 0.32 },
            { beatIndexInLoop: 3, beatNumber: 3, subdivision: 0.0, offsetMs: 5.9, velocity: 0.93 },
            { beatIndexInLoop: 3, beatNumber: 3, subdivision: 0.5, offsetMs: 6.8, velocity: 0.38 },
            { beatIndexInLoop: 5, beatNumber: 5, subdivision: 0.0, offsetMs: 5.6, velocity: 0.91 },
            { beatIndexInLoop: 5, beatNumber: 5, subdivision: 0.75, offsetMs: 7.2, velocity: 0.36 },
            { beatIndexInLoop: 6, beatNumber: 6, subdivision: 0.25, offsetMs: 6.0, velocity: 0.33 },
            { beatIndexInLoop: 7, beatNumber: 7, subdivision: 0.0, offsetMs: 6.0, velocity: 0.94 }
          ]
        },
        {
          role: 'hihat',
          name: 'Hi-Hat (54:46)',
          nameEn: 'Hi-Hat (54:46)',
          nominalOffsetMs: 0.5,
          jitterMadMs: 1.5,
          events: [
            { beatIndexInLoop: 0, beatNumber: 0, subdivision: 0.0, offsetMs: 0.0, velocity: 0.7 },
            { beatIndexInLoop: 0, beatNumber: 0, subdivision: 0.54, offsetMs: 0.8, velocity: 0.5 },
            { beatIndexInLoop: 1, beatNumber: 1, subdivision: 0.0, offsetMs: 0.2, velocity: 0.72 },
            { beatIndexInLoop: 1, beatNumber: 1, subdivision: 0.54, offsetMs: 1.0, velocity: 0.52 },
            { beatIndexInLoop: 2, beatNumber: 2, subdivision: 0.0, offsetMs: 0.1, velocity: 0.71 },
            { beatIndexInLoop: 2, beatNumber: 2, subdivision: 0.54, offsetMs: 0.9, velocity: 0.51 },
            { beatIndexInLoop: 3, beatNumber: 3, subdivision: 0.0, offsetMs: 0.3, velocity: 0.73 },
            { beatIndexInLoop: 3, beatNumber: 3, subdivision: 0.54, offsetMs: 1.2, velocity: 0.53 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.0, offsetMs: 0.0, velocity: 0.7 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.54, offsetMs: 0.7, velocity: 0.49 },
            { beatIndexInLoop: 5, beatNumber: 5, subdivision: 0.0, offsetMs: 0.2, velocity: 0.71 },
            { beatIndexInLoop: 5, beatNumber: 5, subdivision: 0.54, offsetMs: 1.1, velocity: 0.51 },
            { beatIndexInLoop: 6, beatNumber: 6, subdivision: 0.0, offsetMs: 0.1, velocity: 0.72 },
            { beatIndexInLoop: 6, beatNumber: 6, subdivision: 0.54, offsetMs: 0.8, velocity: 0.5 },
            { beatIndexInLoop: 7, beatNumber: 7, subdivision: 0.0, offsetMs: 0.4, velocity: 0.74 },
            { beatIndexInLoop: 7, beatNumber: 7, subdivision: 0.54, offsetMs: 1.0, velocity: 0.52 }
          ]
        },
        {
          role: 'bass',
          name: 'Bajo Funk',
          nameEn: 'Funk Bass',
          nominalOffsetMs: 3.5,
          jitterMadMs: 1.8,
          events: [
            { beatIndexInLoop: 0, beatNumber: 0, subdivision: 0.0, offsetMs: 3.2, pitch: 48.9, velocity: 0.85 },
            { beatIndexInLoop: 1, beatNumber: 1, subdivision: 0.5, offsetMs: 4.0, pitch: 58.2, velocity: 0.82 },
            { beatIndexInLoop: 2, beatNumber: 2, subdivision: 0.75, offsetMs: 3.6, pitch: 65.4, velocity: 0.8 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.0, offsetMs: 3.4, pitch: 48.9, velocity: 0.86 },
            { beatIndexInLoop: 5, beatNumber: 5, subdivision: 0.5, offsetMs: 3.8, pitch: 58.2, velocity: 0.81 }
          ]
        }
      ]
    },
    {
      id: 'john-bonham-levee-breaks',
      name: 'John Bonham — When The Levee Breaks',
      nameEn: 'John Bonham — When The Levee Breaks',
      style: 'Rock lento / Backbeat arrastrado (71 BPM)',
      styleEn: 'Slow Rock / Laid-back backbeat (71 BPM)',
      bpm: 71.0,
      loopBars: 2,
      beatsPerBar: 4,
      description: 'Tempo lento de 71 BPM (T_beat = 845 ms) con caja sostenida muy detrás del pulso (+28.5 ms, fase φ ≈ +0.034), bombo levemente atrás (+3.5 ms) y subdivisión binaria recta (50:50).',
      descriptionEn: 'Slow 71 BPM tempo (T_beat = 845 ms) with sustained snare well behind the beat (+28.5 ms, phase φ ≈ +0.034), kick slightly behind (+3.5 ms), and straight binary subdivision (50:50).',
      tracks: [
        {
          role: 'kick',
          name: 'Bombo (Kick)',
          nameEn: 'Kick',
          nominalOffsetMs: 3.5,
          jitterMadMs: 2.0,
          events: [
            { beatIndexInLoop: 0, beatNumber: 0, subdivision: 0.0, offsetMs: 3.2, velocity: 0.98 },
            { beatIndexInLoop: 0, beatNumber: 0, subdivision: 0.5, offsetMs: 4.0, velocity: 0.85 },
            { beatIndexInLoop: 2, beatNumber: 2, subdivision: 0.5, offsetMs: 3.6, velocity: 0.88 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.0, offsetMs: 3.3, velocity: 0.99 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.5, offsetMs: 3.9, velocity: 0.86 },
            { beatIndexInLoop: 6, beatNumber: 6, subdivision: 0.5, offsetMs: 3.7, velocity: 0.89 }
          ]
        },
        {
          role: 'snare',
          name: 'Caja (Snare)',
          nameEn: 'Snare',
          nominalOffsetMs: 28.5,
          jitterMadMs: 3.5,
          events: [
            { beatIndexInLoop: 1, beatNumber: 1, subdivision: 0.0, offsetMs: 28.1, velocity: 0.96 },
            { beatIndexInLoop: 3, beatNumber: 3, subdivision: 0.0, offsetMs: 29.0, velocity: 0.98 },
            { beatIndexInLoop: 5, beatNumber: 5, subdivision: 0.0, offsetMs: 28.2, velocity: 0.95 },
            { beatIndexInLoop: 7, beatNumber: 7, subdivision: 0.0, offsetMs: 29.4, velocity: 0.97 }
          ]
        },
        {
          role: 'hihat',
          name: 'Hi-Hat (Recto)',
          nameEn: 'Hi-Hat (Straight)',
          nominalOffsetMs: 0.0,
          jitterMadMs: 2.2,
          events: [
            { beatIndexInLoop: 0, beatNumber: 0, subdivision: 0.0, offsetMs: 0.0, velocity: 0.8 },
            { beatIndexInLoop: 0, beatNumber: 0, subdivision: 0.5, offsetMs: 0.5, velocity: 0.65 },
            { beatIndexInLoop: 1, beatNumber: 1, subdivision: 0.0, offsetMs: 0.2, velocity: 0.82 },
            { beatIndexInLoop: 1, beatNumber: 1, subdivision: 0.5, offsetMs: 0.4, velocity: 0.66 },
            { beatIndexInLoop: 2, beatNumber: 2, subdivision: 0.0, offsetMs: -0.2, velocity: 0.81 },
            { beatIndexInLoop: 2, beatNumber: 2, subdivision: 0.5, offsetMs: 0.3, velocity: 0.64 },
            { beatIndexInLoop: 3, beatNumber: 3, subdivision: 0.0, offsetMs: 0.1, velocity: 0.83 },
            { beatIndexInLoop: 3, beatNumber: 3, subdivision: 0.5, offsetMs: 0.6, velocity: 0.67 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.0, offsetMs: 0.0, velocity: 0.8 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.5, offsetMs: 0.3, velocity: 0.65 },
            { beatIndexInLoop: 5, beatNumber: 5, subdivision: 0.0, offsetMs: 0.2, velocity: 0.82 },
            { beatIndexInLoop: 5, beatNumber: 5, subdivision: 0.5, offsetMs: 0.5, velocity: 0.66 },
            { beatIndexInLoop: 6, beatNumber: 6, subdivision: 0.0, offsetMs: -0.1, velocity: 0.8 },
            { beatIndexInLoop: 6, beatNumber: 6, subdivision: 0.5, offsetMs: 0.2, velocity: 0.64 },
            { beatIndexInLoop: 7, beatNumber: 7, subdivision: 0.0, offsetMs: 0.3, velocity: 0.84 },
            { beatIndexInLoop: 7, beatNumber: 7, subdivision: 0.5, offsetMs: 0.4, velocity: 0.67 }
          ]
        },
        {
          role: 'bass',
          name: 'Bajo (Rock)',
          nameEn: 'Rock Bass',
          nominalOffsetMs: 14.0,
          jitterMadMs: 2.8,
          events: [
            { beatIndexInLoop: 0, beatNumber: 0, subdivision: 0.0, offsetMs: 13.5, pitch: 36.7, velocity: 0.9 },
            { beatIndexInLoop: 2, beatNumber: 2, subdivision: 0.5, offsetMs: 14.2, pitch: 36.7, velocity: 0.85 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.0, offsetMs: 13.8, pitch: 36.7, velocity: 0.92 },
            { beatIndexInLoop: 6, beatNumber: 6, subdivision: 0.5, offsetMs: 14.5, pitch: 41.2, velocity: 0.88 }
          ]
        }
      ]
    },
    {
      id: 'hard-bop-jazz-swing',
      name: 'Hard Bop — Swing ternario acústico',
      nameEn: 'Hard Bop — Acoustic triplet swing',
      style: 'Jazz acústico (144 BPM)',
      styleEn: 'Acoustic Jazz (144 BPM)',
      bpm: 144.0,
      loopBars: 2,
      beatsPerBar: 4,
      description: 'Trío de jazz a 144 BPM: contrabajo walking anticipado respecto del pulso (-10.5 ms), bombo suave en negras (-2 ms) y platillo con subdivisión ternaria cercana al tresillo (66.7:33.3).',
      descriptionEn: 'Jazz trio at 144 BPM: walking upright bass ahead of the beat (-10.5 ms), feathered quarter-note kick (-2 ms), and ride/hi-hat with ternary subdivision near triplet (66.7:33.3).',
      tracks: [
        {
          role: 'kick',
          name: 'Bombo (Feathered)',
          nameEn: 'Kick (Feathered)',
          nominalOffsetMs: -2.0,
          jitterMadMs: 1.5,
          events: [
            { beatIndexInLoop: 0, beatNumber: 0, subdivision: 0.0, offsetMs: -2.0, velocity: 0.4 },
            { beatIndexInLoop: 1, beatNumber: 1, subdivision: 0.0, offsetMs: -1.8, velocity: 0.38 },
            { beatIndexInLoop: 2, beatNumber: 2, subdivision: 0.0, offsetMs: -2.2, velocity: 0.42 },
            { beatIndexInLoop: 3, beatNumber: 3, subdivision: 0.0, offsetMs: -1.9, velocity: 0.39 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.0, offsetMs: -2.1, velocity: 0.41 },
            { beatIndexInLoop: 5, beatNumber: 5, subdivision: 0.0, offsetMs: -1.7, velocity: 0.37 },
            { beatIndexInLoop: 6, beatNumber: 6, subdivision: 0.0, offsetMs: -2.3, velocity: 0.43 },
            { beatIndexInLoop: 7, beatNumber: 7, subdivision: 0.0, offsetMs: -1.8, velocity: 0.4 }
          ]
        },
        {
          role: 'snare',
          name: 'Caja (Comping)',
          nameEn: 'Snare (Comping)',
          nominalOffsetMs: 4.0,
          jitterMadMs: 2.5,
          events: [
            { beatIndexInLoop: 1, beatNumber: 1, subdivision: 0.66, offsetMs: 4.2, velocity: 0.65 },
            { beatIndexInLoop: 3, beatNumber: 3, subdivision: 0.0, offsetMs: 3.8, velocity: 0.7 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.66, offsetMs: 4.5, velocity: 0.68 },
            { beatIndexInLoop: 6, beatNumber: 6, subdivision: 0.66, offsetMs: 4.0, velocity: 0.66 }
          ]
        },
        {
          role: 'hihat',
          name: 'Ride / Hi-Hat (66:34)',
          nameEn: 'Ride / Hi-Hat (66:34)',
          nominalOffsetMs: 0.0,
          jitterMadMs: 1.4,
          events: [
            { beatIndexInLoop: 0, beatNumber: 0, subdivision: 0.0, offsetMs: 0.0, velocity: 0.7 },
            { beatIndexInLoop: 0, beatNumber: 0, subdivision: 0.666, offsetMs: 0.5, velocity: 0.55 },
            { beatIndexInLoop: 1, beatNumber: 1, subdivision: 0.0, offsetMs: -0.2, velocity: 0.75 },
            { beatIndexInLoop: 1, beatNumber: 1, subdivision: 0.666, offsetMs: 0.4, velocity: 0.58 },
            { beatIndexInLoop: 2, beatNumber: 2, subdivision: 0.0, offsetMs: 0.1, velocity: 0.72 },
            { beatIndexInLoop: 2, beatNumber: 2, subdivision: 0.666, offsetMs: 0.6, velocity: 0.56 },
            { beatIndexInLoop: 3, beatNumber: 3, subdivision: 0.0, offsetMs: -0.1, velocity: 0.76 },
            { beatIndexInLoop: 3, beatNumber: 3, subdivision: 0.666, offsetMs: 0.5, velocity: 0.57 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.0, offsetMs: 0.0, velocity: 0.7 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.666, offsetMs: 0.3, velocity: 0.54 },
            { beatIndexInLoop: 5, beatNumber: 5, subdivision: 0.0, offsetMs: -0.2, velocity: 0.74 },
            { beatIndexInLoop: 5, beatNumber: 5, subdivision: 0.666, offsetMs: 0.5, velocity: 0.57 },
            { beatIndexInLoop: 6, beatNumber: 6, subdivision: 0.0, offsetMs: 0.1, velocity: 0.73 },
            { beatIndexInLoop: 6, beatNumber: 6, subdivision: 0.666, offsetMs: 0.4, velocity: 0.55 },
            { beatIndexInLoop: 7, beatNumber: 7, subdivision: 0.0, offsetMs: -0.1, velocity: 0.75 },
            { beatIndexInLoop: 7, beatNumber: 7, subdivision: 0.666, offsetMs: 0.6, velocity: 0.58 }
          ]
        },
        {
          role: 'bass',
          name: 'Contrabajo (Walking)',
          nameEn: 'Upright Bass (Walking)',
          nominalOffsetMs: -10.5,
          jitterMadMs: 2.0,
          events: [
            { beatIndexInLoop: 0, beatNumber: 0, subdivision: 0.0, offsetMs: -10.2, pitch: 41.2, velocity: 0.85 },
            { beatIndexInLoop: 1, beatNumber: 1, subdivision: 0.0, offsetMs: -10.8, pitch: 46.2, velocity: 0.83 },
            { beatIndexInLoop: 2, beatNumber: 2, subdivision: 0.0, offsetMs: -10.1, pitch: 51.9, velocity: 0.86 },
            { beatIndexInLoop: 3, beatNumber: 3, subdivision: 0.0, offsetMs: -10.5, pitch: 55.0, velocity: 0.84 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.0, offsetMs: -10.3, pitch: 58.3, velocity: 0.85 },
            { beatIndexInLoop: 5, beatNumber: 5, subdivision: 0.0, offsetMs: -10.9, pitch: 55.0, velocity: 0.82 },
            { beatIndexInLoop: 6, beatNumber: 6, subdivision: 0.0, offsetMs: -10.0, pitch: 51.9, velocity: 0.86 },
            { beatIndexInLoop: 7, beatNumber: 7, subdivision: 0.0, offsetMs: -10.6, pitch: 46.2, velocity: 0.84 }
          ]
        }
      ]
    },
    {
      id: 'robotic-quantized-grid',
      name: 'Referencia cuantizada (Grid estricto)',
      nameEn: 'Quantized reference (Strict grid)',
      style: 'Secuenciador cuantizado (120 BPM)',
      styleEn: 'Quantized sequencer (120 BPM)',
      bpm: 120.0,
      loopBars: 2,
      beatsPerBar: 4,
      description: 'Referencia de desviación nula (0.0 ms en todos los eventos, MAD = 0.0 ms, swing 50:50). Útil como línea de base para contrastar desplazamientos sistemáticos y dispersión.',
      descriptionEn: 'Zero-offset reference (0.0 ms on all events, MAD = 0.0 ms, 50:50 swing). Useful as a baseline to contrast systematic offsets and dispersion.',
      tracks: [
        {
          role: 'kick',
          name: 'Bombo (Grid)',
          nameEn: 'Kick (Grid)',
          nominalOffsetMs: 0.0,
          jitterMadMs: 0.0,
          events: [
            { beatIndexInLoop: 0, beatNumber: 0, subdivision: 0.0, offsetMs: 0.0, velocity: 1.0 },
            { beatIndexInLoop: 2, beatNumber: 2, subdivision: 0.0, offsetMs: 0.0, velocity: 1.0 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.0, offsetMs: 0.0, velocity: 1.0 },
            { beatIndexInLoop: 6, beatNumber: 6, subdivision: 0.0, offsetMs: 0.0, velocity: 1.0 }
          ]
        },
        {
          role: 'snare',
          name: 'Caja (Grid)',
          nameEn: 'Snare (Grid)',
          nominalOffsetMs: 0.0,
          jitterMadMs: 0.0,
          events: [
            { beatIndexInLoop: 1, beatNumber: 1, subdivision: 0.0, offsetMs: 0.0, velocity: 1.0 },
            { beatIndexInLoop: 3, beatNumber: 3, subdivision: 0.0, offsetMs: 0.0, velocity: 1.0 },
            { beatIndexInLoop: 5, beatNumber: 5, subdivision: 0.0, offsetMs: 0.0, velocity: 1.0 },
            { beatIndexInLoop: 7, beatNumber: 7, subdivision: 0.0, offsetMs: 0.0, velocity: 1.0 }
          ]
        },
        {
          role: 'hihat',
          name: 'Hi-Hat (50:50)',
          nameEn: 'Hi-Hat (50:50)',
          nominalOffsetMs: 0.0,
          jitterMadMs: 0.0,
          events: [
            { beatIndexInLoop: 0, beatNumber: 0, subdivision: 0.0, offsetMs: 0.0, velocity: 0.8 },
            { beatIndexInLoop: 0, beatNumber: 0, subdivision: 0.5, offsetMs: 0.0, velocity: 0.8 },
            { beatIndexInLoop: 1, beatNumber: 1, subdivision: 0.0, offsetMs: 0.0, velocity: 0.8 },
            { beatIndexInLoop: 1, beatNumber: 1, subdivision: 0.5, offsetMs: 0.0, velocity: 0.8 },
            { beatIndexInLoop: 2, beatNumber: 2, subdivision: 0.0, offsetMs: 0.0, velocity: 0.8 },
            { beatIndexInLoop: 2, beatNumber: 2, subdivision: 0.5, offsetMs: 0.0, velocity: 0.8 },
            { beatIndexInLoop: 3, beatNumber: 3, subdivision: 0.0, offsetMs: 0.0, velocity: 0.8 },
            { beatIndexInLoop: 3, beatNumber: 3, subdivision: 0.5, offsetMs: 0.0, velocity: 0.8 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.0, offsetMs: 0.0, velocity: 0.8 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.5, offsetMs: 0.0, velocity: 0.8 },
            { beatIndexInLoop: 5, beatNumber: 5, subdivision: 0.0, offsetMs: 0.0, velocity: 0.8 },
            { beatIndexInLoop: 5, beatNumber: 5, subdivision: 0.5, offsetMs: 0.0, velocity: 0.8 },
            { beatIndexInLoop: 6, beatNumber: 6, subdivision: 0.0, offsetMs: 0.0, velocity: 0.8 },
            { beatIndexInLoop: 6, beatNumber: 6, subdivision: 0.5, offsetMs: 0.0, velocity: 0.8 },
            { beatIndexInLoop: 7, beatNumber: 7, subdivision: 0.0, offsetMs: 0.0, velocity: 0.8 },
            { beatIndexInLoop: 7, beatNumber: 7, subdivision: 0.5, offsetMs: 0.0, velocity: 0.8 }
          ]
        },
        {
          role: 'bass',
          name: 'Bajo (Grid)',
          nameEn: 'Bass (Grid)',
          nominalOffsetMs: 0.0,
          jitterMadMs: 0.0,
          events: [
            { beatIndexInLoop: 0, beatNumber: 0, subdivision: 0.0, offsetMs: 0.0, pitch: 48.9, velocity: 0.9 },
            { beatIndexInLoop: 2, beatNumber: 2, subdivision: 0.0, offsetMs: 0.0, pitch: 48.9, velocity: 0.9 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.0, offsetMs: 0.0, pitch: 48.9, velocity: 0.9 },
            { beatIndexInLoop: 6, beatNumber: 6, subdivision: 0.0, offsetMs: 0.0, pitch: 48.9, velocity: 0.9 }
          ]
        }
      ]
    }
  ];

  window.GrooveCatalog = GrooveCatalog;
})(typeof window !== 'undefined' ? window : this);
