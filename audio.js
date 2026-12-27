// Gentle tactile Web Audio synthesizer + optional English word pronunciation
// Zero external audio dependencies; unlocks smoothly on first interaction

(function () {
  const PENTATONIC_HZ = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5]; // C5 D5 E5 G5 A5 C6

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this.enVoice = null;
      this._initVoices();
    }

    _initVoices() {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      const pick = () => {
        const voices = window.speechSynthesis.getVoices() || [];
        this.enVoice =
          voices.find(v => v.lang === 'en-US' && /Samantha|Alex|Google US|Natural|Aria/i.test(v.name)) ||
          voices.find(v => v.lang && v.lang.startsWith('en-US')) ||
          voices.find(v => v.lang && v.lang.startsWith('en')) ||
          null;
      };
      pick();
      window.speechSynthesis.onvoiceschanged = pick;
    }

    _ensureCtx() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    setEnabled(val) {
      this.enabled = Boolean(val);
      if (!this.enabled && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    }

    // Soft marimba-like note climbing pentatonic scale with streak
    playKeyHit(stepIndex = 0) {
      const ctx = this._ensureCtx();
      if (!ctx) return;

      const now = ctx.currentTime;
      const freq = PENTATONIC_HZ[stepIndex % PENTATONIC_HZ.length];

      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();
      const overGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.18, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

      overGain.gain.setValueAtTime(0.001, now);
      overGain.gain.exponentialRampToValueAtTime(0.045, now + 0.008);
      overGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

      osc.connect(gain);
      overtone.connect(overGain);
      gain.connect(ctx.destination);
      overGain.connect(ctx.destination);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + 0.17);
      overtone.stop(now + 0.08);
    }

    // Gentle soft wooden tap (non-punishing miss sound)
    playMiss() {
      const ctx = this._ensureCtx();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.exponentialRampToValueAtTime(145, now + 0.11);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.14, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.13);
    }

    // Bright cheerful 3-note chime on finishing a word
    playWordComplete() {
      const ctx = this._ensureCtx();
      if (!ctx) return;

      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const start = ctx.currentTime + idx * 0.065;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.15, start + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.24);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(start);
        osc.stop(start + 0.25);
      });
    }

    // Joyful celebratory fanfare when clearing a stage
    playStageClear() {
      const ctx = this._ensureCtx();
      if (!ctx) return;

      const melody = [
        { f: 523.25, t: 0.00, d: 0.14 },
        { f: 659.25, t: 0.11, d: 0.14 },
        { f: 783.99, t: 0.22, d: 0.14 },
        { f: 1046.5, t: 0.34, d: 0.34 },
        { f: 783.99, t: 0.52, d: 0.14 },
        { f: 1046.5, t: 0.65, d: 0.50 }
      ];

      melody.forEach(({ f, t, d }) => {
        const start = ctx.currentTime + t;
        const osc = ctx.createOscillator();
        const harmonic = ctx.createOscillator();
        const gain = ctx.createGain();
        const hGain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, start);

        harmonic.type = 'triangle';
        harmonic.frequency.setValueAtTime(f * 1.5, start);

        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.18, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, start + d);

        hGain.gain.setValueAtTime(0.001, start);
        hGain.gain.exponentialRampToValueAtTime(0.04, start + 0.015);
        hGain.gain.exponentialRampToValueAtTime(0.001, start + d * 0.7);

        osc.connect(gain);
        harmonic.connect(hGain);
        gain.connect(ctx.destination);
        hGain.connect(ctx.destination);

        osc.start(start);
        harmonic.start(start);
        osc.stop(start + d + 0.02);
        harmonic.stop(start + d + 0.02);
      });
    }

    // Gentle UI click for toggles
    playSoftClick() {
      const ctx = this._ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(700, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.045);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.08, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.055);
    }

    // Pronounce English word naturally via Web Speech API
    speakWord(word) {
      if (!this.enabled || !word) return;
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(word);
        utter.lang = 'en-US';
        utter.rate = 0.86;
        utter.pitch = 1.05;
        utter.volume = 0.9;
        if (this.enVoice) utter.voice = this.enVoice;
        window.speechSynthesis.speak(utter);
      } catch (_) {
        // Silently ignore if speech synthesis is unavailable
      }
    }
  }

  window.soundEngine = new SoundEngine();
})();
