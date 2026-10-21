/**
 * groove-catalog.js - Curated presets and benchmarks representing
 * iconic rhythmic feels, swing profiles, and microtiming configurations.
 * 
 * Part of groovescope v2.0.0
 */

(function (window) {
  'use strict';

  const GrooveCatalog = [
    {
      id: 'j-dilla-drunken-pocket',
      name: 'J Dilla / Questlove "Drunken" Hip-Hop Groove',
      style: 'Neo-Soul / Hip-Hop Loose Pocket',
      bpm: 92.0,
      loopBars: 2,
      beatsPerBar: 4,
      description: 'Célebre toque arrastrado (laid-back) y desfasado. La caja (snare) cae deliberadamente retrasada (+24 ms), el bombo se anticipa sutilmente (-6 ms) y el hi-hat oscila con un swing micro-desplazado entre 58% y 62%.',
      tracks: [
        {
          role: 'kick',
          name: 'Bombo (Kick)',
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
          nominalOffsetMs: +24.5,
          jitterMadMs: 4.2,
          events: [
            { beatIndexInLoop: 1, beatNumber: 1, subdivision: 0.0, offsetMs: +23.8, velocity: 0.9 },
            { beatIndexInLoop: 3, beatNumber: 3, subdivision: 0.0, offsetMs: +26.1, velocity: 0.92 },
            { beatIndexInLoop: 5, beatNumber: 5, subdivision: 0.0, offsetMs: +24.0, velocity: 0.88 },
            { beatIndexInLoop: 7, beatNumber: 7, subdivision: 0.0, offsetMs: +25.2, velocity: 0.94 }
          ]
        },
        {
          role: 'hihat',
          name: 'Hi-Hat (16ths Swing)',
          nominalOffsetMs: +3.0,
          jitterMadMs: 3.5,
          events: [
            // 8th & 16th subdivisions with ~59% swing
            { beatIndexInLoop: 0, beatNumber: 0, subdivision: 0.0, offsetMs: 0.0, velocity: 0.75 },
            { beatIndexInLoop: 0, beatNumber: 0, subdivision: 0.58, offsetMs: +2.5, velocity: 0.5 },
            { beatIndexInLoop: 1, beatNumber: 1, subdivision: 0.0, offsetMs: 0.5, velocity: 0.7 },
            { beatIndexInLoop: 1, beatNumber: 1, subdivision: 0.60, offsetMs: +3.1, velocity: 0.52 },
            { beatIndexInLoop: 2, beatNumber: 2, subdivision: 0.0, offsetMs: -1.0, velocity: 0.72 },
            { beatIndexInLoop: 2, beatNumber: 2, subdivision: 0.59, offsetMs: +4.0, velocity: 0.48 },
            { beatIndexInLoop: 3, beatNumber: 3, subdivision: 0.0, offsetMs: 0.8, velocity: 0.76 },
            { beatIndexInLoop: 3, beatNumber: 3, subdivision: 0.61, offsetMs: +3.5, velocity: 0.55 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.0, offsetMs: 0.0, velocity: 0.74 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.58, offsetMs: +2.8, velocity: 0.51 },
            { beatIndexInLoop: 5, beatNumber: 5, subdivision: 0.0, offsetMs: 0.5, velocity: 0.71 },
            { beatIndexInLoop: 5, beatNumber: 5, subdivision: 0.60, offsetMs: +3.2, velocity: 0.53 },
            { beatIndexInLoop: 6, beatNumber: 6, subdivision: 0.0, offsetMs: -0.5, velocity: 0.73 },
            { beatIndexInLoop: 6, beatNumber: 6, subdivision: 0.59, offsetMs: +3.8, velocity: 0.49 },
            { beatIndexInLoop: 7, beatNumber: 7, subdivision: 0.0, offsetMs: 1.0, velocity: 0.77 },
            { beatIndexInLoop: 7, beatNumber: 7, subdivision: 0.61, offsetMs: +4.1, velocity: 0.56 }
          ]
        },
        {
          role: 'bass',
          name: 'Bajo (Sub-Bass)',
          nominalOffsetMs: +11.0,
          jitterMadMs: 3.0,
          events: [
            { beatIndexInLoop: 0, beatNumber: 0, subdivision: 0.0, offsetMs: +10.5, pitch: 46.2, velocity: 0.85 },
            { beatIndexInLoop: 2, beatNumber: 2, subdivision: 0.5, offsetMs: +12.0, pitch: 46.2, velocity: 0.8 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.0, offsetMs: +11.2, pitch: 41.2, velocity: 0.88 },
            { beatIndexInLoop: 6, beatNumber: 6, subdivision: 0.5, offsetMs: +10.8, pitch: 51.9, velocity: 0.82 }
          ]
        }
      ]
    },
    {
      id: 'clyde-stubblefield-funky-drummer',
      name: 'Clyde Stubblefield "Funky Drummer" Pocket',
      style: 'Classic Funk / James Brown Pocket',
      bpm: 98.0,
      loopBars: 2,
      beatsPerBar: 4,
      description: 'El pináculo del groove funk bailable. Bombo sólido anclado al pulso (+1.5 ms), caja con backbeat milimétrico (+5.8 ms) y ghost notes hipnóticas, swing sutil de semicorcheas al 54:46.',
      tracks: [
        {
          role: 'kick',
          name: 'Bombo (Kick)',
          nominalOffsetMs: +1.5,
          jitterMadMs: 1.2,
          events: [
            { beatIndexInLoop: 0, beatNumber: 0, subdivision: 0.0, offsetMs: +1.2, velocity: 0.95 },
            { beatIndexInLoop: 1, beatNumber: 1, subdivision: 0.5, offsetMs: +1.8, velocity: 0.82 },
            { beatIndexInLoop: 2, beatNumber: 2, subdivision: 0.75, offsetMs: +1.5, velocity: 0.78 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.0, offsetMs: +1.4, velocity: 0.94 },
            { beatIndexInLoop: 5, beatNumber: 5, subdivision: 0.5, offsetMs: +1.9, velocity: 0.83 },
            { beatIndexInLoop: 6, beatNumber: 6, subdivision: 0.75, offsetMs: +1.3, velocity: 0.79 }
          ]
        },
        {
          role: 'snare',
          name: 'Caja (Snare & Ghost Notes)',
          nominalOffsetMs: +5.8,
          jitterMadMs: 2.1,
          events: [
            { beatIndexInLoop: 1, beatNumber: 1, subdivision: 0.0, offsetMs: +5.5, velocity: 0.92 }, // Accent
            { beatIndexInLoop: 1, beatNumber: 1, subdivision: 0.75, offsetMs: +7.0, velocity: 0.35 }, // Ghost
            { beatIndexInLoop: 2, beatNumber: 2, subdivision: 0.25, offsetMs: +6.2, velocity: 0.32 }, // Ghost
            { beatIndexInLoop: 3, beatNumber: 3, subdivision: 0.0, offsetMs: +5.9, velocity: 0.93 }, // Accent
            { beatIndexInLoop: 3, beatNumber: 3, subdivision: 0.5, offsetMs: +6.8, velocity: 0.38 }, // Ghost
            { beatIndexInLoop: 5, beatNumber: 5, subdivision: 0.0, offsetMs: +5.6, velocity: 0.91 }, // Accent
            { beatIndexInLoop: 5, beatNumber: 5, subdivision: 0.75, offsetMs: +7.2, velocity: 0.36 }, // Ghost
            { beatIndexInLoop: 6, beatNumber: 6, subdivision: 0.25, offsetMs: +6.0, velocity: 0.33 }, // Ghost
            { beatIndexInLoop: 7, beatNumber: 7, subdivision: 0.0, offsetMs: +6.0, velocity: 0.94 }  // Accent
          ]
        },
        {
          role: 'hihat',
          name: 'Hi-Hat (In-the-Pocket 54:46)',
          nominalOffsetMs: +0.5,
          jitterMadMs: 1.5,
          events: [
            { beatIndexInLoop: 0, beatNumber: 0, subdivision: 0.0, offsetMs: 0.0, velocity: 0.7 },
            { beatIndexInLoop: 0, beatNumber: 0, subdivision: 0.54, offsetMs: +0.8, velocity: 0.5 },
            { beatIndexInLoop: 1, beatNumber: 1, subdivision: 0.0, offsetMs: 0.2, velocity: 0.72 },
            { beatIndexInLoop: 1, beatNumber: 1, subdivision: 0.54, offsetMs: +1.0, velocity: 0.52 },
            { beatIndexInLoop: 2, beatNumber: 2, subdivision: 0.0, offsetMs: 0.1, velocity: 0.71 },
            { beatIndexInLoop: 2, beatNumber: 2, subdivision: 0.54, offsetMs: +0.9, velocity: 0.51 },
            { beatIndexInLoop: 3, beatNumber: 3, subdivision: 0.0, offsetMs: 0.3, velocity: 0.73 },
            { beatIndexInLoop: 3, beatNumber: 3, subdivision: 0.54, offsetMs: +1.2, velocity: 0.53 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.0, offsetMs: 0.0, velocity: 0.7 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.54, offsetMs: +0.7, velocity: 0.49 },
            { beatIndexInLoop: 5, beatNumber: 5, subdivision: 0.0, offsetMs: 0.2, velocity: 0.71 },
            { beatIndexInLoop: 5, beatNumber: 5, subdivision: 0.54, offsetMs: +1.1, velocity: 0.51 },
            { beatIndexInLoop: 6, beatNumber: 6, subdivision: 0.0, offsetMs: 0.1, velocity: 0.72 },
            { beatIndexInLoop: 6, beatNumber: 6, subdivision: 0.54, offsetMs: +0.8, velocity: 0.5 },
            { beatIndexInLoop: 7, beatNumber: 7, subdivision: 0.0, offsetMs: 0.4, velocity: 0.74 },
            { beatIndexInLoop: 7, beatNumber: 7, subdivision: 0.54, offsetMs: +1.0, velocity: 0.52 }
          ]
        },
        {
          role: 'bass',
          name: 'Bajo Funk',
          nominalOffsetMs: +3.5,
          jitterMadMs: 1.8,
          events: [
            { beatIndexInLoop: 0, beatNumber: 0, subdivision: 0.0, offsetMs: +3.2, pitch: 48.9, velocity: 0.85 },
            { beatIndexInLoop: 1, beatNumber: 1, subdivision: 0.5, offsetMs: +4.0, pitch: 58.2, velocity: 0.82 },
            { beatIndexInLoop: 2, beatNumber: 2, subdivision: 0.75, offsetMs: +3.6, pitch: 65.4, velocity: 0.8 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.0, offsetMs: +3.4, pitch: 48.9, velocity: 0.86 },
            { beatIndexInLoop: 5, beatNumber: 5, subdivision: 0.5, offsetMs: +3.8, pitch: 58.2, velocity: 0.81 }
          ]
        }
      ]
    },
    {
      id: 'john-bonham-levee-breaks',
      name: 'John Bonham "When The Levee Breaks" Heavy Drag',
      style: 'Heavy Rock / Giant Laid-Back Backbeat',
      bpm: 71.0,
      loopBars: 2,
      beatsPerBar: 4,
      description: 'El icónico golpe pesado de Led Zeppelin grabado en Headley Grange. Tempo lento de 71 BPM con caja con retardo masivo (+28.5 ms), bombo implacable y subdivisión recta sin swing (50:50).',
      tracks: [
        {
          role: 'kick',
          name: 'Bombo (Heavy Kick)',
          nominalOffsetMs: +3.5,
          jitterMadMs: 2.0,
          events: [
            { beatIndexInLoop: 0, beatNumber: 0, subdivision: 0.0, offsetMs: +3.2, velocity: 0.98 },
            { beatIndexInLoop: 0, beatNumber: 0, subdivision: 0.5, offsetMs: +4.0, velocity: 0.85 },
            { beatIndexInLoop: 2, beatNumber: 2, subdivision: 0.5, offsetMs: +3.6, velocity: 0.88 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.0, offsetMs: +3.3, velocity: 0.99 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.5, offsetMs: +3.9, velocity: 0.86 },
            { beatIndexInLoop: 6, beatNumber: 6, subdivision: 0.5, offsetMs: +3.7, velocity: 0.89 }
          ]
        },
        {
          role: 'snare',
          name: 'Caja (Deep Cavernous Drag)',
          nominalOffsetMs: +28.5,
          jitterMadMs: 3.5,
          events: [
            { beatIndexInLoop: 1, beatNumber: 1, subdivision: 0.0, offsetMs: +28.1, velocity: 0.96 },
            { beatIndexInLoop: 3, beatNumber: 3, subdivision: 0.0, offsetMs: +29.0, velocity: 0.98 },
            { beatIndexInLoop: 5, beatNumber: 5, subdivision: 0.0, offsetMs: +28.2, velocity: 0.95 },
            { beatIndexInLoop: 7, beatNumber: 7, subdivision: 0.0, offsetMs: +29.4, velocity: 0.97 }
          ]
        },
        {
          role: 'hihat',
          name: 'Hi-Hat (Straight 8ths)',
          nominalOffsetMs: +0.0,
          jitterMadMs: 2.2,
          events: [
            { beatIndexInLoop: 0, beatNumber: 0, subdivision: 0.0, offsetMs: 0.0, velocity: 0.8 },
            { beatIndexInLoop: 0, beatNumber: 0, subdivision: 0.5, offsetMs: +0.5, velocity: 0.65 },
            { beatIndexInLoop: 1, beatNumber: 1, subdivision: 0.0, offsetMs: 0.2, velocity: 0.82 },
            { beatIndexInLoop: 1, beatNumber: 1, subdivision: 0.5, offsetMs: +0.4, velocity: 0.66 },
            { beatIndexInLoop: 2, beatNumber: 2, subdivision: 0.0, offsetMs: -0.2, velocity: 0.81 },
            { beatIndexInLoop: 2, beatNumber: 2, subdivision: 0.5, offsetMs: +0.3, velocity: 0.64 },
            { beatIndexInLoop: 3, beatNumber: 3, subdivision: 0.0, offsetMs: 0.1, velocity: 0.83 },
            { beatIndexInLoop: 3, beatNumber: 3, subdivision: 0.5, offsetMs: +0.6, velocity: 0.67 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.0, offsetMs: 0.0, velocity: 0.8 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.5, offsetMs: +0.3, velocity: 0.65 },
            { beatIndexInLoop: 5, beatNumber: 5, subdivision: 0.0, offsetMs: 0.2, velocity: 0.82 },
            { beatIndexInLoop: 5, beatNumber: 5, subdivision: 0.5, offsetMs: +0.5, velocity: 0.66 },
            { beatIndexInLoop: 6, beatNumber: 6, subdivision: 0.0, offsetMs: -0.1, velocity: 0.8 },
            { beatIndexInLoop: 6, beatNumber: 6, subdivision: 0.5, offsetMs: +0.2, velocity: 0.64 },
            { beatIndexInLoop: 7, beatNumber: 7, subdivision: 0.0, offsetMs: 0.3, velocity: 0.84 },
            { beatIndexInLoop: 7, beatNumber: 7, subdivision: 0.5, offsetMs: +0.4, velocity: 0.67 }
          ]
        },
        {
          role: 'bass',
          name: 'Bajo Rock Pesado',
          nominalOffsetMs: +14.0,
          jitterMadMs: 2.8,
          events: [
            { beatIndexInLoop: 0, beatNumber: 0, subdivision: 0.0, offsetMs: +13.5, pitch: 36.7, velocity: 0.9 },
            { beatIndexInLoop: 2, beatNumber: 2, subdivision: 0.5, offsetMs: +14.2, pitch: 36.7, velocity: 0.85 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.0, offsetMs: +13.8, pitch: 36.7, velocity: 0.92 },
            { beatIndexInLoop: 6, beatNumber: 6, subdivision: 0.5, offsetMs: +14.5, pitch: 41.2, velocity: 0.88 }
          ]
        }
      ]
    },
    {
      id: 'hard-bop-jazz-swing',
      name: 'Classic Hard Bop Jazz Swing',
      style: 'Acoustic Jazz / Triplet Swing',
      bpm: 144.0,
      loopBars: 2,
      beatsPerBar: 4,
      description: 'El balance clásico de trío de jazz acústico. El contrabajo (walking bass) "tira hacia adelante" (-10 ms) marcando el pulso, mientras el ride cymbal y el hi-hat sostienen el swing de tresillo exacto (66:34).',
      tracks: [
        {
          role: 'kick',
          name: 'Bombo Jazz (Feathered 4-on-floor)',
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
          name: 'Caja Jazz (Comping Syncopations)',
          nominalOffsetMs: +4.0,
          jitterMadMs: 2.5,
          events: [
            { beatIndexInLoop: 1, beatNumber: 1, subdivision: 0.66, offsetMs: +4.2, velocity: 0.65 },
            { beatIndexInLoop: 3, beatNumber: 3, subdivision: 0.0, offsetMs: +3.8, velocity: 0.7 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.66, offsetMs: +4.5, velocity: 0.68 },
            { beatIndexInLoop: 6, beatNumber: 6, subdivision: 0.66, offsetMs: +4.0, velocity: 0.66 }
          ]
        },
        {
          role: 'hihat',
          name: 'Ride & Hi-Hat (66:34 Triplet Swing)',
          nominalOffsetMs: +0.0,
          jitterMadMs: 1.4,
          events: [
            { beatIndexInLoop: 0, beatNumber: 0, subdivision: 0.0, offsetMs: 0.0, velocity: 0.7 },
            { beatIndexInLoop: 0, beatNumber: 0, subdivision: 0.666, offsetMs: +0.5, velocity: 0.55 },
            { beatIndexInLoop: 1, beatNumber: 1, subdivision: 0.0, offsetMs: -0.2, velocity: 0.75 },
            { beatIndexInLoop: 1, beatNumber: 1, subdivision: 0.666, offsetMs: +0.4, velocity: 0.58 },
            { beatIndexInLoop: 2, beatNumber: 2, subdivision: 0.0, offsetMs: 0.1, velocity: 0.72 },
            { beatIndexInLoop: 2, beatNumber: 2, subdivision: 0.666, offsetMs: +0.6, velocity: 0.56 },
            { beatIndexInLoop: 3, beatNumber: 3, subdivision: 0.0, offsetMs: -0.1, velocity: 0.76 },
            { beatIndexInLoop: 3, beatNumber: 3, subdivision: 0.666, offsetMs: +0.5, velocity: 0.57 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.0, offsetMs: 0.0, velocity: 0.7 },
            { beatIndexInLoop: 4, beatNumber: 4, subdivision: 0.666, offsetMs: +0.3, velocity: 0.54 },
            { beatIndexInLoop: 5, beatNumber: 5, subdivision: 0.0, offsetMs: -0.2, velocity: 0.74 },
            { beatIndexInLoop: 5, beatNumber: 5, subdivision: 0.666, offsetMs: +0.5, velocity: 0.57 },
            { beatIndexInLoop: 6, beatNumber: 6, subdivision: 0.0, offsetMs: 0.1, velocity: 0.73 },
            { beatIndexInLoop: 6, beatNumber: 6, subdivision: 0.666, offsetMs: +0.4, velocity: 0.55 },
            { beatIndexInLoop: 7, beatNumber: 7, subdivision: 0.0, offsetMs: -0.1, velocity: 0.75 },
            { beatIndexInLoop: 7, beatNumber: 7, subdivision: 0.666, offsetMs: +0.6, velocity: 0.58 }
          ]
        },
        {
          role: 'bass',
          name: 'Contrabajo (Walking Ahead -10ms)',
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
      name: 'Caja de Ritmos Cuantizada (Robot Grid)',
      style: 'Electronic / Zero-Deviation Benchmark',
      bpm: 120.0,
      loopBars: 2,
      beatsPerBar: 4,
      description: 'Línea de base estricta generada por secuenciador por pasos (DAW quantize 100%). Desviación de 0.0 ms en todos los eventos y MAD de 0.0 ms. Sirve como hipótesis nula para evidenciar la naturaleza humana del microtiming.',
      tracks: [
        {
          role: 'kick',
          name: 'Bombo Cuantizado',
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
          name: 'Caja Cuantizada',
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
          name: 'Hi-Hat (Exact 50:50 16ths)',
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
          name: 'Bajo Cuantizado',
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
