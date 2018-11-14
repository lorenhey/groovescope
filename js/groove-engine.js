/**
 * groove-engine.js - Rigorous mathematical and audio synthesis engine
 * for microtiming, relational timing, swing ratios, and A/B performance diffs.
 * 
 * Part of groovescope v2.0.0
 */

(function (window) {
  'use strict';

  // --- STATISTICAL HELPERS ---

  function median(arr) {
    if (!arr || arr.length === 0) return 0;
    const sorted = [...arr].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2.0;
  }

  function mad(arr) {
    if (!arr || arr.length === 0) return 0;
    const med = median(arr);
    const diffs = arr.map(x => Math.abs(x - med));
    return median(diffs);
  }

  function stdDevFromMad(valMad) {
    return 1.4826 * valMad;
  }

  // --- CORE TIMING METRICS ---

  /**
   * Computes microtiming for a list of event times (in seconds)
   * relative to a beat grid and optional subdivisions.
   */
  function computeMicrotiming(events, beats, subdivisions) {
    const results = [];
    const refs = (subdivisions && subdivisions.length > 0) ? subdivisions : beats;
    if (!refs || refs.length === 0 || !events || events.length === 0) {
      return { items: [], medianOffsetMs: 0, madOffsetMs: 0, sigmaMs: 0 };
    }

    const refTimes = refs.map(r => r.time);
    const deltasMs = [];

    events.forEach(ev => {
      const t = ev.time;
      let minDiff = Infinity;
      let nearestRef = null;

      for (let i = 0; i < refTimes.length; i++) {
        const diff = t - refTimes[i];
        if (Math.abs(diff) < Math.abs(minDiff)) {
          minDiff = diff;
          nearestRef = refs[i];
        }
      }

      // Local beat duration
      let tBeat = 0.5; // fallback
      if (beats && beats.length > 1) {
        let bIdx = 0;
        let bMin = Infinity;
        for (let b = 0; b < beats.length; b++) {
          const d = Math.abs(beats[b].time - t);
          if (d < bMin) {
            bMin = d;
            bIdx = b;
          }
        }
        if (bIdx < beats.length - 1) {
          tBeat = beats[bIdx + 1].time - beats[bIdx].time;
        } else if (bIdx > 0) {
          tBeat = beats[bIdx].time - beats[bIdx - 1].time;
        }
      }

      const deltaMs = minDiff * 1000.0;
      deltasMs.push(deltaMs);

      results.push({
        event: ev,
        time: t,
        refTime: nearestRef ? nearestRef.time : t,
        deltaMs: deltaMs,
        phase: tBeat > 0 ? (minDiff / tBeat) : 0,
        subdivisionFraction: nearestRef ? nearestRef.fraction : 0
      });
    });

    const medMs = median(deltasMs);
    const mMs = mad(deltasMs);

    return {
      items: results,
      deltasMs: deltasMs,
      medianOffsetMs: medMs,
      madOffsetMs: mMs,
      sigmaMs: stdDevFromMad(mMs),
      count: events.length
    };
  }

  /**
   * Computes swing ratio: r = d1 / (d1 + d2)
   * for consecutive alternating subdivisions.
   */
  function computeSwingRatio(events) {
    if (!events || events.length < 3) {
      return { medianRatio: 0.5, madRatio: 0, ratios: [], swingPercentage: 50.0 };
    }

    const times = events.map(e => e.time).sort((a, b) => a - b);
    const iois = [];
    for (let i = 0; i < times.length - 1; i++) {
      iois.push(times[i + 1] - times[i]);
    }

    const ratios = [];
    for (let i = 0; i < iois.length - 1; i += 2) {
      const d1 = iois[i];
      const d2 = iois[i + 1];
      if (d1 + d2 > 0.01) {
        const r = d1 / (d1 + d2);
        ratios.push(r);
      }
    }

    if (ratios.length === 0) {
      return { medianRatio: 0.5, madRatio: 0, ratios: [], swingPercentage: 50.0 };
    }

    const medR = median(ratios);
    const madR = mad(ratios);

    return {
      medianRatio: medR,
      madRatio: madR,
      ratios: ratios,
      swingPercentage: medR * 100.0,
      description: describeSwing(medR)
    };
  }

  function describeSwing(ratio) {
    if (ratio < 0.52) return 'Straight / Recto (50:50)';
    if (ratio < 0.57) return 'Light Swing / In the Pocket (55:45)';
    if (ratio < 0.63) return 'Medium Swing / Dilla Feel (60:40)';
    if (ratio < 0.69) return 'Hard Triplet Swing (66:34)';
    return 'Heavy Dotted Eighth / Shuffle (> 70:30)';
  }

  /**
   * Relational timing: e.g. Bass relative to Kick.
   * delta = t_B - t_A
   */
  function computeRelationalTiming(eventsA, eventsB, maxDistSec = 0.12) {
    if (!eventsA || !eventsB || eventsA.length === 0 || eventsB.length === 0) {
      return { medianDeltaMs: null, madDeltaMs: null, deltasMs: [], count: 0 };
    }

    const timesB = eventsB.map(e => e.time);
    const deltasMs = [];

    eventsA.forEach(ea => {
      let minDiff = Infinity;
      for (let j = 0; j < timesB.length; j++) {
        const diff = timesB[j] - ea.time;
        if (Math.abs(diff) < Math.abs(minDiff)) {
          minDiff = diff;
        }
      }
      if (Math.abs(minDiff) <= maxDistSec) {
        deltasMs.push(minDiff * 1000.0);
      }
    });

    if (deltasMs.length === 0) {
      return { medianDeltaMs: null, madDeltaMs: null, deltasMs: [], count: 0 };
    }

    const medMs = median(deltasMs);
    const mMs = mad(deltasMs);

    return {
      medianDeltaMs: medMs,
      madDeltaMs: mMs,
      deltasMs: deltasMs,
      count: deltasMs.length
    };
  }

  /**
   * Compares Take A vs Take B
   */
  function comparePerformances(eventsA, eventsB, beats, subdivisions) {
    const resA = computeMicrotiming(eventsA, beats, subdivisions);
    const resB = computeMicrotiming(eventsB, beats, subdivisions);

    const diffMedMs = resB.medianOffsetMs - resA.medianOffsetMs;
    const diffMadMs = resB.madOffsetMs - resA.madOffsetMs;
    const tightnessRatio = resA.madOffsetMs > 0 ? (resB.madOffsetMs / resA.madOffsetMs) : 1.0;

    return {
      takeA: resA,
      takeB: resB,
      diffMedianMs: diffMedMs,
      diffMadMs: diffMadMs,
      tightnessRatio: tightnessRatio,
      tighterTake: diffMadMs > 0 ? 'Take A (más consistente)' : (diffMadMs < 0 ? 'Take B (más consistente)' : 'Equivalente')
    };
  }

  // --- WEB AUDIO REAL-TIME SYNTHESIZER ---

  class GrooveAudioEngine {
    constructor() {
      this.ctx = null;
      this.isPlaying = false;
      this.tempoBpm = 100.0;
      this.currentPattern = null;
      this.loopBars = 2;
      this.beatsPerBar = 4;
      this.scheduleAheadTime = 0.15; // 150ms lookahead
      this.lookaheadIntervalMs = 25; // 25ms timer
      this.timerId = null;
      this.currentBeatIndex = 0;
      this.nextNoteTime = 0.0;
      this.playheadCallbacks = [];

      // Volume gains
      this.masterGain = null;
      this.trackGains = {
        kick: null,
        snare: null,
        hihat: null,
        bass: null,
        click: null
      };
      this.trackMutes = {
        kick: false,
        snare: false,
        hihat: false,
        bass: false,
        click: true // Click off by default
      };
    }

    initAudio() {
      if (this.ctx) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.85, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      for (const track in this.trackGains) {
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(this.trackMutes[track] ? 0.0 : 1.0, this.ctx.currentTime);
        g.connect(this.masterGain);
        this.trackGains[track] = g;
      }
    }

    setMute(track, isMuted) {
      this.trackMutes[track] = isMuted;
      if (this.trackGains[track] && this.ctx) {
        this.trackGains[track].gain.setValueAtTime(isMuted ? 0.0 : 1.0, this.ctx.currentTime);
      }
    }

    setTempo(bpm) {
      this.tempoBpm = Math.max(30, Math.min(300, bpm));
    }

    loadPattern(pattern) {
      this.currentPattern = pattern;
      if (pattern && pattern.bpm) {
        this.tempoBpm = pattern.bpm;
      }
    }

    start() {
      this.initAudio();
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      if (this.isPlaying) return;

      this.isPlaying = true;
      this.currentBeatIndex = 0;
      this.nextNoteTime = this.ctx.currentTime + 0.05;

      this.timerId = setInterval(() => this.scheduler(), this.lookaheadIntervalMs);
    }

    stop() {
      if (!this.isPlaying) return;
      this.isPlaying = false;
      if (this.timerId) {
        clearInterval(this.timerId);
        this.timerId = null;
      }
      this.notifyPlayhead(-1);
    }

    scheduler() {
      if (!this.isPlaying || !this.currentPattern) return;
      const beatSec = 60.0 / this.tempoBpm;
      const totalBeats = this.loopBars * this.beatsPerBar;

      while (this.nextNoteTime < this.ctx.currentTime + this.scheduleAheadTime) {
        this.scheduleBeat(this.currentBeatIndex, this.nextNoteTime);
        this.nextNoteTime += beatSec;
        this.currentBeatIndex = (this.currentBeatIndex + 1) % totalBeats;
      }
    }

    scheduleBeat(beatIdx, beatTime) {
      const beatSec = 60.0 / this.tempoBpm;
      const p = this.currentPattern;
      if (!p) return;

      // 1. Play reference click
      const isDownbeat = (beatIdx % this.beatsPerBar === 0);
      this.playClick(beatTime, isDownbeat);

      // 2. Play events assigned to this beat from each track
      p.tracks.forEach(tr => {
        if (this.trackMutes[tr.role]) return;
        const events = tr.events;
        events.forEach(ev => {
          // Check if event falls into this beat window [beatIdx * beatSec, (beatIdx+1) * beatSec)
          const targetBeatTime = ev.beatNumber * beatSec + (ev.subdivision * beatSec);
          const evTime = beatTime + (ev.subdivision * beatSec) + (ev.offsetMs / 1000.0);

          if (ev.beatIndexInLoop === beatIdx) {
            if (tr.role === 'kick') this.playKick(evTime, ev.velocity || 0.9);
            else if (tr.role === 'snare') this.playSnare(evTime, ev.velocity || 0.85);
            else if (tr.role === 'hihat') this.playHiHat(evTime, ev.velocity || 0.7);
            else if (tr.role === 'bass') this.playBass(evTime, ev.pitch || 55.0, ev.velocity || 0.8);
          }
        });
      });

      // Notify UI playhead
      setTimeout(() => {
        if (this.isPlaying) this.notifyPlayhead(beatIdx);
      }, Math.max(0, (beatTime - this.ctx.currentTime) * 1000.0));
    }

    playKick(time, velocity = 0.9) {
      if (!this.ctx || this.trackMutes.kick) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(140.0, time);
      osc.frequency.exponentialRampToValueAtTime(38.0, time + 0.08);

      gain.gain.setValueAtTime(velocity * 1.1, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.28);

      osc.connect(gain);
      gain.connect(this.trackGains.kick);

      osc.start(time);
      osc.stop(time + 0.3);
    }

    playSnare(time, velocity = 0.85) {
      if (!this.ctx || this.trackMutes.snare) return;
      // Body (tuned drum head)
      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(185.0, time);
      osc.frequency.exponentialRampToValueAtTime(95.0, time + 0.06);
      oscGain.gain.setValueAtTime(velocity * 0.7, time);
      oscGain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
      osc.connect(oscGain);
      oscGain.connect(this.trackGains.snare);
      osc.start(time);
      osc.stop(time + 0.15);

      // Noise snap (snare wires)
      const bufferSize = this.ctx.sampleRate * 0.2;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 900;

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(velocity * 0.8, time);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(this.trackGains.snare);

      noise.start(time);
      noise.stop(time + 0.25);
    }

    playHiHat(time, velocity = 0.7) {
      if (!this.ctx || this.trackMutes.hihat) return;
      const bufferSize = this.ctx.sampleRate * 0.06;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 6500;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(velocity * 0.5, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.trackGains.hihat);

      noise.start(time);
      noise.stop(time + 0.06);
    }

    playBass(time, freq = 55.0, velocity = 0.8) {
      if (!this.ctx || this.trackMutes.bass) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, time);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(380, time);
      filter.frequency.exponentialRampToValueAtTime(120, time + 0.3);

      gain.gain.setValueAtTime(velocity * 0.6, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.38);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.trackGains.bass);

      osc.start(time);
      osc.stop(time + 0.4);
    }

    playClick(time, isDownbeat = false) {
      if (!this.ctx || this.trackMutes.click) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = isDownbeat ? 1800.0 : 1100.0;
      gain.gain.setValueAtTime(isDownbeat ? 0.35 : 0.2, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.03);

      osc.connect(gain);
      gain.connect(this.trackGains.click);

      osc.start(time);
      osc.stop(time + 0.04);
    }

    onPlayhead(cb) {
      this.playheadCallbacks.push(cb);
    }

    notifyPlayhead(beatIdx) {
      this.playheadCallbacks.forEach(cb => cb(beatIdx));
    }
  }

  // Exports
  window.GrooveEngine = {
    median: median,
    mad: mad,
    stdDevFromMad: stdDevFromMad,
    computeMicrotiming: computeMicrotiming,
    computeSwingRatio: computeSwingRatio,
    computeRelationalTiming: computeRelationalTiming,
    comparePerformances: comparePerformances,
    GrooveAudioEngine: GrooveAudioEngine
  };

})(typeof window !== 'undefined' ? window : this);
