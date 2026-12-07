// audio.js — sound for "Bioskop Terakhir": real recorded effects (earshot
// .ogg files under game/sounds/) for clicks, pickups and wins, plus a
// synthesized waltz on the Web Audio API so the game never ships silent.
// The AudioContext is created lazily and resumed on the first gesture,
// because browsers block autoplay before the player interacts.

import { CONFIG } from './config.js';

// Real sound files the build generated with earshot (all marked clean).
// Missing files are skipped quietly; the synth fallback still answers.
const REAL_SOUNDS = {
  click: 'sounds/click.ogg',
  pickup: 'sounds/pickup.ogg',
  success: 'sounds/success.ogg',
  door: 'sounds/door.ogg',
  meow: 'sounds/meow.ogg',
  projector: 'sounds/projector.ogg',
};

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicBus = null;
    this.sfxBus = null;
    this.muted = false;
    this.musicOn = true;
    this.musicTimer = null;
    this.musicStep = 0;
    this.realCache = new Map();
    this.unlocked = false;
  }

  // Call from any user gesture. Safe to call repeatedly.
  unlock() {
    if (this.unlocked) {
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    this.unlocked = true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = CONFIG.masterVolume;
      this.master.connect(this.ctx.destination);
      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = CONFIG.musicVolume;
      this.musicBus.connect(this.master);
      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = CONFIG.sfxVolume;
      this.sfxBus.connect(this.master);
    } catch {
      this.ctx = null;
    }
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : CONFIG.masterVolume;
  }

  // ---- real recorded effects -------------------------------------------
  playReal(name) {
    if (!this.ctx || this.muted) return;
    const url = REAL_SOUNDS[name];
    if (!url) return;
    const cached = this.realCache.get(name);
    if (cached) {
      this._playBuffer(cached);
      return;
    }
    fetch(url)
      .then((r) => (r.ok ? r.arrayBuffer() : null))
      .then((bytes) => (bytes ? this.ctx.decodeAudioData(bytes) : null))
      .then((buffer) => {
        if (!buffer) return;
        this.realCache.set(name, buffer);
        this._playBuffer(buffer);
      })
      .catch(() => {});
  }

  _playBuffer(buffer) {
    if (!this.ctx || !this.sfxBus) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(this.sfxBus);
    src.start();
  }

  // ---- synthesized fallback / UI blips ----------------------------------
  blip(freq = 660, dur = 0.08, type = 'sine', vol = 0.25) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(this.sfxBus);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  // A soft two-note "got it" chime when a real file is missing.
  chime() {
    this.blip(523.25, 0.12, 'sine', 0.3);
    setTimeout(() => this.blip(783.99, 0.18, 'sine', 0.3), 90);
  }

  // Public entry: prefer the real recording, fall back to synth.
  play(name) {
    if (!this.ctx) return;
    if (REAL_SOUNDS[name]) {
      if (this.realCache.has(name)) this._playBuffer(this.realCache.get(name));
      else {
        this.playReal(name);
        return;
      }
      return;
    }
    if (name === 'pickup') this.chime();
    else this.blip();
  }

  // ---- music: a slow A-minor waltz, scheduled ahead, never setInterval --
  startMusic() {
    if (!this.ctx || this.musicTimer) return;
    // A-minor waltz: bass on beat 1, two soft chords after.
    const bass = [110.0, 87.31, 98.0, 82.41]; // A2 F2 G2 E2
    const chords = [
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [196.0, 246.94, 293.66],
      [164.81, 207.65, 246.94],
    ];
    const stepDur = 60 / CONFIG.musicBpm;
    let nextTime = this.ctx.currentTime + 0.1;
    let bar = 0;
    const scheduleBar = () => {
      if (!this.ctx) return;
      const b = bass[bar % bass.length];
      const ch = chords[bar % chords.length];
      this._note(b, nextTime, stepDur * 0.9, 'triangle', 0.5, this.musicBus);
      for (let beat = 1; beat < 3; beat++) {
        for (const f of ch) {
          this._note(f, nextTime + beat * stepDur, stepDur * 0.85, 'sine', 0.12, this.musicBus);
        }
      }
      // A sparse music-box melody on top, one note per bar.
      const melody = [440.0, 523.25, 493.88, 392.0, 440.0, 329.63, 392.0, 523.25];
      this._note(melody[bar % melody.length], nextTime + stepDur, stepDur * 1.6, 'sine', 0.14, this.musicBus);
      nextTime += stepDur * 3;
      bar++;
      this.musicTimer = setTimeout(scheduleBar, (nextTime - this.ctx.currentTime - 0.4) * 1000);
    };
    scheduleBar();
  }

  stopMusic() {
    if (this.musicTimer) clearTimeout(this.musicTimer);
    this.musicTimer = null;
  }

  _note(freq, when, dur, type, vol, bus) {
    if (!this.ctx || !bus) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, when);
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(vol, when + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(when);
    osc.stop(when + dur + 0.05);
  }
}
