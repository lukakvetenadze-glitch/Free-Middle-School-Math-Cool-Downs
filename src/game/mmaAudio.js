export class MmaAudio {
  ctx = null;
  noiseBuf = null;
  walkoutTimer = null;
  crowdGain = null;
  crowdSrc = null;
  beatStep = 0;
  muted = false;
  ensure() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      const len = this.ctx.sampleRate * 2;
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {
      });
    }
    return this.ctx;
  }
  unlock() {
    this.ensure();
  }
  setMuted(m) {
    this.muted = m;
    if (m) {
      this.stopWalkoutSong();
      this.stopCrowdBed();
    }
  }
  /** Driving stadium entrance track (104 BPM hip-hop/rock walkout beat with punchy kicks, snare, bassline & arena brass stabs) */
  startWalkoutSong() {
    this.stopWalkoutSong();
    const ctx = this.ensure();
    if (!ctx) return;
    this.startCrowdBed(0.055);
    this.beatStep = 0;
    const bassNotes = [73.42, 73.42, 87.31, 65.41, 73.42, 73.42, 98, 82.41];
    const stepMs = 144;
    const triggerStep = () => {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const s = this.beatStep % 16;
      const bar = Math.floor(this.beatStep / 16) % 4;
      if (s === 0 || s === 6 || s === 8 || s === 14) {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(128, now);
        o.frequency.exponentialRampToValueAtTime(38, now + 0.14);
        g.gain.setValueAtTime(0.32, now);
        g.gain.exponentialRampToValueAtTime(1e-4, now + 0.24);
        o.connect(g);
        g.connect(this.ctx.destination);
        o.start(now);
        o.stop(now + 0.25);
      }
      if ((s === 4 || s === 12) && this.noiseBuf) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuf;
        const f = this.ctx.createBiquadFilter();
        f.type = "bandpass";
        f.frequency.value = 1850;
        f.Q.value = 0.9;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.16, now);
        g.gain.exponentialRampToValueAtTime(1e-4, now + 0.14);
        src.connect(f);
        f.connect(g);
        g.connect(this.ctx.destination);
        src.start(now, Math.random() * 0.5, 0.16);
      }
      if (s % 2 === 0 && this.noiseBuf) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuf;
        const hp = this.ctx.createBiquadFilter();
        hp.type = "highpass";
        hp.frequency.value = 6800;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(s % 4 === 2 ? 0.045 : 0.022, now);
        g.gain.exponentialRampToValueAtTime(1e-4, now + 0.045);
        src.connect(hp);
        hp.connect(g);
        g.connect(this.ctx.destination);
        src.start(now, Math.random() * 0.5, 0.05);
      }
      if (s === 0 || s === 3 || s === 8 || s === 11) {
        const freq = bassNotes[(bar * 2 + (s >= 8 ? 1 : 0)) % bassNotes.length];
        const o = this.ctx.createOscillator();
        const lp = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        o.type = "sawtooth";
        o.frequency.value = freq;
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(520, now);
        lp.frequency.exponentialRampToValueAtTime(160, now + 0.24);
        g.gain.setValueAtTime(0.13, now);
        g.gain.exponentialRampToValueAtTime(1e-4, now + 0.28);
        o.connect(lp);
        lp.connect(g);
        g.connect(this.ctx.destination);
        o.start(now);
        o.stop(now + 0.3);
      }
      if (s === 0 && bar % 2 === 0) {
        const chord = bar === 0 ? [146.83, 220, 293.66] : [130.81, 196, 261.63];
        chord.forEach((f) => {
          if (!this.ctx) return;
          const o = this.ctx.createOscillator();
          const lp = this.ctx.createBiquadFilter();
          const g = this.ctx.createGain();
          o.type = "sawtooth";
          o.frequency.value = f;
          lp.type = "lowpass";
          lp.frequency.setValueAtTime(1100, now);
          lp.frequency.exponentialRampToValueAtTime(420, now + 0.55);
          g.gain.setValueAtTime(1e-3, now);
          g.gain.linearRampToValueAtTime(0.045, now + 0.04);
          g.gain.exponentialRampToValueAtTime(1e-4, now + 0.62);
          o.connect(lp);
          lp.connect(g);
          g.connect(this.ctx.destination);
          o.start(now);
          o.stop(now + 0.65);
        });
      }
      this.beatStep++;
    };
    triggerStep();
    this.walkoutTimer = window.setInterval(triggerStep, stepMs);
  }
  stopWalkoutSong() {
    if (this.walkoutTimer !== null) {
      window.clearInterval(this.walkoutTimer);
      this.walkoutTimer = null;
    }
  }
  /** Continuous filtered stadium crowd murmur that swells on big hits */
  startCrowdBed(level = 0.032) {
    const ctx = this.ensure();
    if (!ctx || !this.noiseBuf) return;
    if (this.crowdSrc) {
      if (this.crowdGain) this.crowdGain.gain.setTargetAtTime(level, ctx.currentTime, 0.3);
      return;
    }
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 620;
    bp.Q.value = 0.55;
    const g = ctx.createGain();
    g.gain.setValueAtTime(level, ctx.currentTime);
    src.connect(bp);
    bp.connect(g);
    g.connect(ctx.destination);
    src.start();
    this.crowdSrc = src;
    this.crowdGain = g;
  }
  swellCrowd(peak = 0.14, duration = 1.2) {
    if (!this.ctx || !this.crowdGain || this.muted) return;
    const now = this.ctx.currentTime;
    this.crowdGain.gain.cancelScheduledValues(now);
    this.crowdGain.gain.setValueAtTime(this.crowdGain.gain.value, now);
    this.crowdGain.gain.linearRampToValueAtTime(peak, now + 0.12);
    this.crowdGain.gain.exponentialRampToValueAtTime(0.032, now + duration);
  }
  stopCrowdBed() {
    try {
      this.crowdSrc?.stop();
    } catch {
    }
    this.crowdSrc = null;
    this.crowdGain = null;
  }
  playBell() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [892, 1784, 2480, 3190].forEach((freq, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = i % 2 === 0 ? "triangle" : "sine";
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.11 / (i + 1), now);
      g.gain.exponentialRampToValueAtTime(1e-4, now + 1.4);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(now);
      o.stop(now + 1.45);
    });
    this.swellCrowd(0.11, 1.5);
  }
  playHit(power = 0.65, isKick = false) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const sub = ctx.createOscillator();
    const sg = ctx.createGain();
    sub.type = "sine";
    sub.frequency.setValueAtTime(isKick ? 195 : 155 + power * 45, now);
    sub.frequency.exponentialRampToValueAtTime(34, now + 0.16);
    sg.gain.setValueAtTime(0.24 * power + 0.08, now);
    sg.gain.exponentialRampToValueAtTime(1e-4, now + 0.2);
    sub.connect(sg);
    sg.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.22);
    if (this.noiseBuf) {
      const n = ctx.createBufferSource();
      n.buffer = this.noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = isKick ? 1650 : 980 + power * 640;
      bp.Q.value = isKick ? 1.4 : 0.8;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime((isKick ? 0.22 : 0.16) * power + 0.04, now);
      ng.gain.exponentialRampToValueAtTime(1e-4, now + 0.09);
      n.connect(bp);
      bp.connect(ng);
      ng.connect(ctx.destination);
      n.start(now, Math.random() * 0.5, 0.1);
    }
    if (power > 0.78) this.swellCrowd(0.16, 1.4);
  }
  playSlam() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(112, now);
    o.frequency.exponentialRampToValueAtTime(24, now + 0.42);
    g.gain.setValueAtTime(0.36, now);
    g.gain.exponentialRampToValueAtTime(1e-4, now + 0.45);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(now);
    o.stop(now + 0.46);
    if (this.noiseBuf) {
      const n = ctx.createBufferSource();
      n.buffer = this.noiseBuf;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 340;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.24, now);
      ng.gain.exponentialRampToValueAtTime(1e-4, now + 0.36);
      n.connect(lp);
      lp.connect(ng);
      ng.connect(ctx.destination);
      n.start(now, Math.random() * 0.5, 0.4);
    }
    this.swellCrowd(0.18, 1.8);
  }
  playBlock() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(210, now);
    o.frequency.exponentialRampToValueAtTime(75, now + 0.08);
    g.gain.setValueAtTime(0.12, now);
    g.gain.exponentialRampToValueAtTime(1e-4, now + 0.09);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(now);
    o.stop(now + 0.1);
  }
  dispose() {
    this.stopWalkoutSong();
    this.stopCrowdBed();
    try {
      this.ctx?.close();
    } catch {
    }
    this.ctx = null;
  }
}
