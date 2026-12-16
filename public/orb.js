// A sphere of linked points that swells with whoever is speaking.
export function createOrb(canvas, getState, getLevel) {
  const ctx = canvas.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const COUNT = 170;
  const points = Array.from({ length: COUNT }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / COUNT, r = Math.sqrt(1 - y * y), a = i * 2.39996;
    return { x: Math.cos(a) * r, y, z: Math.sin(a) * r, seed: Math.random() * 6.28,
      from: 1.6 + Math.random() * 1.4 };
  });
  const links = [];
  for (let i = 0; i < COUNT; i++)
    for (let j = i + 1; j < COUNT; j++) {
      const p = points[i], q = points[j];
      if (Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) < 0.34) links.push([i, j]);
    }
  const COLORS = { idle: [150,165,255], connecting: [200,210,255], speaking: [94,242,200], listening: [255,181,71], error: [255,133,133] };
  let color = [...COLORS.idle], level = 0, spin = 0, born = performance.now(), rings = [], lastRing = 0;

  function frame(now) {
    const size = canvas.clientWidth, dpr = Math.min(devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(size * dpr)) canvas.width = canvas.height = Math.round(size * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    const state = getState();
    level += (Math.min(1, getLevel()) - level) * 0.18;
    color = color.map((c, i) => c + (COLORS[state][i] - c) * 0.07);
    const rgb = color.map(Math.round).join(",");
    spin += still ? 0 : state === "connecting" ? 0.022 : 0.0025 + level * 0.012;
    const t = still ? 0 : now / 1000, mid = size / 2;
    const radius = size * (0.29 + level * 0.07 + (still ? 0 : Math.sin(t * 1.3) * 0.006));
    const arrive = still ? 1 : 1 - Math.pow(1 - Math.min(1, (now - born) / 1600), 3);

    const glow = ctx.createRadialGradient(mid, mid, 0, mid, mid, Math.min(mid, radius * 1.6));
    glow.addColorStop(0, `rgba(${rgb},${0.22 + level * 0.35})`);
    glow.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);

    if (!still && level > 0.22 && now - lastRing > 260) { rings.push(now); lastRing = now; }
    rings = rings.filter((start) => now - start < 1200);
    for (const start of rings) {
      const age = (now - start) / 1200;
      // Your voice draws rings inward; SENA's voice sends them outward.
      const r = Math.min(mid - 1, radius * (state === "listening" ? 1.5 - age * 0.4 : 1.1 + age * 0.4));
      ctx.strokeStyle = `rgba(${rgb},${(1 - age) * 0.45})`;
      ctx.beginPath(); ctx.arc(mid, mid, r, 0, Math.PI * 2); ctx.stroke();
    }

    const cos = Math.cos(spin), sin = Math.sin(spin), tc = Math.cos(0.35), ts = Math.sin(0.35);
    const view = points.map((p) => {
      const wave = 1 + Math.sin(t * 2.4 + p.seed + p.y * 4) * (0.015 + level * 0.14);
      const k = wave * (p.from + (1 - p.from) * arrive);
      const x = p.x * cos - p.z * sin, z0 = p.x * sin + p.z * cos;
      const y = p.y * tc - z0 * ts, z = p.y * ts + z0 * tc;
      const depth = 1 / (1 - z * 0.22);
      return { x: mid + x * radius * k * depth, y: mid + y * radius * k * depth, z };
    });
    ctx.lineWidth = 1;
    for (const [i, j] of links) {
      const a = view[i], b = view[j];
      ctx.strokeStyle = `rgba(${rgb},${(0.08 + (a.z + b.z + 2) * 0.09) * arrive})`;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    for (const v of view) {
      ctx.fillStyle = `rgba(${rgb},${0.3 + (v.z + 1) * 0.35})`;
      ctx.beginPath(); ctx.arc(v.x, v.y, 1 + (v.z + 1) * 1.1 + level * 1.5, 0, Math.PI * 2); ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
