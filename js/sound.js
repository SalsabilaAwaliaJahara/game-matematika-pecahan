/* =========================================================
   Sound FX (Web Audio API) & Confetti Celebration Engine
   ========================================================= */

const SoundFX = (() => {
  let ctx = null;
  let enabled = true;

  function ensureCtx() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, duration = 0.12, type = "sine", vol = 0.14, delay = 0) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    isEnabled: () => enabled,
    setEnabled(val) {
      enabled = Boolean(val);
    },
    toggle() {
      enabled = !enabled;
      if (enabled) this.click();
      return enabled;
    },
    click() {
      tone(520, 0.06, "triangle", 0.09);
    },
    correct(streak = 1) {
      const boost = Math.min(streak - 1, 5) * 40;
      tone(523.25 + boost, 0.1, "triangle", 0.14, 0);
      tone(659.25 + boost, 0.12, "triangle", 0.15, 0.08);
      tone(783.99 + boost, 0.18, "sine", 0.16, 0.16);
    },
    wrong() {
      tone(280, 0.14, "sawtooth", 0.08, 0);
      tone(210, 0.22, "sawtooth", 0.08, 0.11);
    },
    coin() {
      tone(987.77, 0.07, "sine", 0.12, 0);
      tone(1318.51, 0.16, "sine", 0.12, 0.06);
    },
    bossHit() {
      tone(160, 0.12, "square", 0.12, 0);
      tone(110, 0.18, "sawtooth", 0.1, 0.05);
      tone(620, 0.12, "triangle", 0.12, 0.08);
    },
    fanfare() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => tone(n, 0.22, "triangle", 0.14, i * 0.095));
      tone(1046.5, 0.42, "sine", 0.15, 0.4);
    },
    hint() {
      tone(680, 0.1, "sine", 0.1, 0);
      tone(860, 0.16, "sine", 0.1, 0.09);
    },
  };
})();

const Confetti = (() => {
  const colors = ["#10b981", "#f59e0b", "#f43f5e", "#3b82f6", "#a855f7", "#fde047"];
  let particles = [];
  let rafId = null;

  function launch(count = 70) {
    const canvas = document.getElementById("confetti-canvas");
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const ctx = canvas.getContext("2d");

    for (let i = 0; i < count; i++) {
      particles.push({
        x: canvas.width * (0.2 + Math.random() * 0.6),
        y: canvas.height * 0.18 + (Math.random() - 0.5) * 40,
        vx: (Math.random() - 0.5) * 11,
        vy: -Math.random() * 8 - 3,
        size: 6 + Math.random() * 7,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.25,
        color: colors[i % colors.length],
        life: 80 + Math.random() * 55,
      });
    }

    if (rafId) return;
    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles = particles.filter((p) => p.life > 0);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.24;
        p.rot += p.vrot;
        p.life -= 1;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 30));
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
        ctx.restore();
      }
      if (particles.length > 0) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };
    rafId = requestAnimationFrame(tick);
  }

  return { launch };
})();
