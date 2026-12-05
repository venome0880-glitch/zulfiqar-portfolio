// Lightweight Web Audio API dark-ambient synthesizer fallback
// plus optional external audio URL playback with browser autoplay awareness.

class AmbientAudioController {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.oscillators = [];
    this.audioEl = null;
    this.currentUrl = null;
    this.isPlaying = false;
    this.volume = 0.5;
    this.chordTimer = null;
    this.stopTimer = null;
    this.audioElUnlocked = false;
    this.unlockCancelled = false;
    this.unlockPromise = null;
  }

  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.audioEl) {
      this.audioEl.volume = this.volume;
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.isPlaying ? this.volume * 0.14 : 0,
        this.ctx.currentTime,
        0.08
      );
    }
  }

  async unlock(customUrl = null) {
    if (customUrl) {
      if (!this.audioEl || this.currentUrl !== customUrl) {
        this.audioEl = new Audio(customUrl);
        this.currentUrl = customUrl;
        this.audioEl.loop = true;
        this.audioEl.preload = 'auto';
        this.audioElUnlocked = false;
      }
      if (this.audioElUnlocked) return true;
      if (this.unlockPromise) return this.unlockPromise;

      this.unlockCancelled = false;
      this.unlockPromise = (async () => {
        try {
          this.audioEl.muted = true;
          await this.audioEl.play();
          if (!this.unlockCancelled && !this.isPlaying) {
            this.audioEl.pause();
            this.audioEl.currentTime = 0;
          }
          this.audioEl.muted = false;
          this.audioEl.volume = this.volume;
          this.audioElUnlocked = true;
          return true;
        } catch {
          this.audioEl.muted = false;
          return false;
        } finally {
          this.unlockPromise = null;
        }
      })();
      return this.unlockPromise;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      try {
        await Promise.race([
          this.ctx.resume(),
          new Promise((resolve) => setTimeout(resolve, 80)),
        ]);
      } catch {
        return false;
      }
    }
    return this.ctx.state === 'running';
  }

  async start(customUrl = null) {
    this.unlockCancelled = true;
    if (this.stopTimer) {
      clearTimeout(this.stopTimer);
      this.stopTimer = null;
    }

    if (customUrl) {
      if (!this.audioEl || this.currentUrl !== customUrl) {
        this.stopImmediate();
        this.audioEl = new Audio(customUrl);
        this.currentUrl = customUrl;
        this.audioEl.loop = true;
        this.audioEl.preload = 'auto';
        this.audioElUnlocked = false;
      }
      this.audioEl.muted = false;
      this.audioEl.volume = this.volume;
      if (!this.audioEl.paused) {
        this.isPlaying = true;
        this.audioElUnlocked = true;
        return true;
      }
      try {
        await this.audioEl.play();
        this.isPlaying = true;
        this.audioElUnlocked = true;
        return true;
      } catch {
        this.isPlaying = false;
        return false;
      }
    }

    if (this.isPlaying && this.oscillators.length > 0 && this.ctx?.state === 'running') {
      return true;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }

    if (this.ctx.state === 'suspended') {
      try {
        await Promise.race([
          this.ctx.resume(),
          new Promise((resolve) => setTimeout(resolve, 80)),
        ]);
      } catch {
        return false;
      }
    }

    if (this.ctx.state !== 'running') {
      this.isPlaying = false;
      return false;
    }

    this.stopOscillatorsImmediate();
    this.isPlaying = true;

    const master = this.ctx.createGain();
    master.gain.setValueAtTime(0.0001, this.ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(
      Math.max(0.001, this.volume * 0.14),
      this.ctx.currentTime + 0.65
    );

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(560, this.ctx.currentTime);
    filter.Q.setValueAtTime(0.9, this.ctx.currentTime);

    filter.connect(master);
    master.connect(this.ctx.destination);
    this.masterGain = master;

    // Warm dark-ambient minor9 chord voicing
    const chords = [
      [110.0, 164.81, 196.0, 246.94],
      [98.0, 146.83, 174.61, 220.0],
      [87.31, 130.81, 164.81, 207.65],
      [103.83, 155.56, 196.0, 233.08],
    ];

    let chordIndex = 0;
    const baseChord = chords[0];

    this.oscillators = baseChord.map((freq, idx) => {
      const osc = this.ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      osc.detune.setValueAtTime((idx - 1.5) * 4.5, this.ctx.currentTime);
      osc.connect(filter);
      osc.start();
      return osc;
    });

    if (this.chordTimer) clearInterval(this.chordTimer);
    this.chordTimer = setInterval(() => {
      if (!this.ctx || !this.oscillators.length) return;
      chordIndex = (chordIndex + 1) % chords.length;
      const next = chords[chordIndex];
      this.oscillators.forEach((osc, i) => {
        osc.frequency.setTargetAtTime(next[i], this.ctx.currentTime, 1.2);
      });
    }, 5200);

    return true;
  }

  stopOscillatorsImmediate() {
    if (this.chordTimer) {
      clearInterval(this.chordTimer);
      this.chordTimer = null;
    }
    const oscs = this.oscillators;
    this.oscillators = [];
    oscs.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Ignore already stopped oscillators
      }
    });
  }

  stopImmediate() {
    this.isPlaying = false;
    if (this.stopTimer) {
      clearTimeout(this.stopTimer);
      this.stopTimer = null;
    }
    if (this.audioEl) {
      this.audioEl.pause();
    }
    this.stopOscillatorsImmediate();
  }

  stop() {
    this.isPlaying = false;
    if (this.chordTimer) {
      clearInterval(this.chordTimer);
      this.chordTimer = null;
    }
    if (this.audioEl) {
      this.audioEl.pause();
    }
    if (this.masterGain && this.ctx) {
      try {
        this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.14);
      } catch {
        // Ignore teardown errors
      }
    }
    const oscs = this.oscillators;
    this.oscillators = [];
    if (this.stopTimer) clearTimeout(this.stopTimer);
    this.stopTimer = setTimeout(() => {
      this.stopTimer = null;
      oscs.forEach((osc) => {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // Ignore already stopped oscillators
        }
      });
    }, 240);
  }
}

export const ambientAudio = new AmbientAudioController();
