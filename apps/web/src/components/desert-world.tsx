'use client';

import { useEffect, useRef } from 'react';

type Chapter = {
  sky: [string, string, string];
  orb: string;
  dunes: [string, string, string];
  stars: number;
  lanterns: number;
};

const CHAPTERS: Chapter[] = [
  { sky: ['#2b1a3d', '#7a3b52', '#e8918a'], orb: '#ffd479', dunes: ['#6d2f3a', '#4a2430', '#2c1622'], stars: 0.05, lanterns: 0 },
  { sky: ['#1d2a4a', '#3f5f8f', '#e9c46a'], orb: '#fff3c4', dunes: ['#a8544d', '#7a3b3f', '#4a2430'], stars: 0, lanterns: 0 },
  { sky: ['#2a1a4a', '#a8544d', '#ff6b35'], orb: '#ff8c42', dunes: ['#7a3b3f', '#4a2430', '#2c1622'], stars: 0.25, lanterns: 0.2 },
  { sky: ['#12002a', '#3d0f4d', '#e63946'], orb: '#e786c0', dunes: ['#2b0a4d', '#1d0636', '#120324'], stars: 0.8, lanterns: 0.7 },
  { sky: ['#05030c', '#120324', '#2a9d8f'], orb: '#e6d9ff', dunes: ['#120324', '#0a0218', '#05010c'], stars: 1, lanterns: 1 },
  { sky: ['#0d0a14', '#2a1a4a', '#ff2e88'], orb: '#ffd479', dunes: ['#1d0636', '#120324', '#05010c'], stars: 1, lanterns: 1 },
];

const ACCENTS = ['#ff6b35', '#e63946', '#2a9d8f', '#e9c46a', '#e786c0', '#adff2f'];

function hex(h: string): [number, number, number] {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mix(a: string, b: string, t: number): string {
  const x = hex(a); const y = hex(b);
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(',')})`;
}
function rgba(h: string, a: number): string {
  const [r, g, b] = hex(h);
  return `rgba(${r},${g},${b},${a})`;
}

type Star = { x: number; y: number; r: number; tw: number };
type Mote = { x: number; y: number; vx: number; vy: number; r: number };
type Lantern = { x: number; y: number; vy: number; ph: number; s: number };
type Spark = { x: number; y: number; vx: number; vy: number; life: number; max: number; c: string };

export function DesertWorld() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    let W = 0; let H = 0; let dpr = 1;
    let raf = 0; let running = true; let last = performance.now(); let t = 0;
    let progress = 0;
    let stars: Star[] = []; let motes: Mote[] = []; let lanterns: Lantern[] = [];
    let sparks: Spark[] = []; let nextBurst = 0;

    const seed = (n: number) => {
      const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
      return x - Math.floor(x);
    };

    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const starCount = coarse ? 90 : 170;
      stars = Array.from({ length: starCount }, (_, i) => ({
        x: seed(i) * W, y: seed(i + 99) * H * 0.7, r: 0.5 + seed(i + 7) * 1.5, tw: seed(i + 31) * Math.PI * 2,
      }));
      motes = Array.from({ length: coarse ? 26 : 54 }, (_, i) => ({
        x: seed(i + 3) * W, y: seed(i + 55) * H, vx: 4 + seed(i) * 10, vy: -2 - seed(i + 9) * 6, r: 0.6 + seed(i + 4) * 1.6,
      }));
      lanterns = Array.from({ length: coarse ? 8 : 16 }, (_, i) => ({
        x: seed(i + 71) * W, y: H * (0.5 + seed(i + 13) * 0.6), vy: 8 + seed(i + 21) * 14, ph: seed(i) * 6.28, s: 3 + seed(i + 5) * 4,
      }));
    };

    const readProgress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    };

    const ridge = (x: number, layer: number, off: number) => {
      const base = H * (0.72 + layer * 0.09);
      const a = H * (0.035 - layer * 0.008);
      return base + Math.sin((x + off) / (W / 4.2) + layer * 1.7) * a + Math.sin((x + off) / (W / 11) + layer * 3.1) * a * 0.45;
    };

    const camel = (x: number, y: number, s: number, fill: string) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(0, -6, 4, -10, 8, -10);
      ctx.bezierCurveTo(10, -16, 14, -18, 18, -18);
      ctx.bezierCurveTo(22, -18, 24, -16, 26, -13);
      ctx.bezierCurveTo(28, -17, 32, -19, 36, -19);
      ctx.bezierCurveTo(40, -19, 43, -16, 44, -12);
      ctx.bezierCurveTo(48, -12, 50, -9, 50, -5);
      ctx.lineTo(48, 0); ctx.lineTo(45, 0); ctx.lineTo(44, -4); ctx.lineTo(40, -4);
      ctx.lineTo(39, 0); ctx.lineTo(36, 0); ctx.lineTo(35, -4); ctx.lineTo(24, -4);
      ctx.lineTo(23, 0); ctx.lineTo(20, 0); ctx.lineTo(19, -4); ctx.lineTo(12, -4);
      ctx.lineTo(11, 0); ctx.lineTo(8, 0); ctx.lineTo(7, -4); ctx.lineTo(2, -4);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(44, -12); ctx.quadraticCurveTo(50, -18, 52, -24);
      ctx.lineTo(55, -24); ctx.lineTo(54, -20); ctx.lineTo(50, -14);
      ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(53, -25, 2.2, 0, 6.283); ctx.fill();
      ctx.restore();
    };

    const burst = (x: number, y: number) => {
      const c = ACCENTS[Math.floor(Math.random() * ACCENTS.length)];
      const n = coarse ? 34 : 60;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + Math.random() * 0.2;
        const sp = 60 + Math.random() * 150;
        sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0, max: 0.9 + Math.random() * 0.7, c });
      }
    };

    const ignite = () => {
      burst(W * (0.2 + Math.random() * 0.6), H * (0.12 + Math.random() * 0.25));
      burst(W * (0.2 + Math.random() * 0.6), H * (0.12 + Math.random() * 0.25));
    };

    const draw = (dt: number) => {
      const f = progress * (CHAPTERS.length - 1);
      const i0 = Math.min(CHAPTERS.length - 1, Math.floor(f));
      const i1 = Math.min(CHAPTERS.length - 1, i0 + 1);
      const k = f - i0;
      const A = CHAPTERS[i0]; const B = CHAPTERS[i1];
      const sky0 = mix(A.sky[0], B.sky[0], k);
      const sky1 = mix(A.sky[1], B.sky[1], k);
      const sky2 = mix(A.sky[2], B.sky[2], k);
      const orb = mix(A.orb, B.orb, k);
      const d0 = mix(A.dunes[0], B.dunes[0], k);
      const d1 = mix(A.dunes[1], B.dunes[1], k);
      const d2 = mix(A.dunes[2], B.dunes[2], k);
      const starF = A.stars + (B.stars - A.stars) * k;
      const lantF = A.lanterns + (B.lanterns - A.lanterns) * k;

      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, sky0); g.addColorStop(0.55, sky1); g.addColorStop(1, sky2);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      if (starF > 0.01) {
        for (const s of stars) {
          const tw = 0.55 + 0.45 * Math.sin(t * 1.6 + s.tw);
          ctx.globalAlpha = starF * tw;
          ctx.fillStyle = '#f4ecd8';
          ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      const sunX = W * (0.12 + progress * 0.76);
      const sunY = H * (0.82 - Math.sin(Math.min(1, progress * 1.35) * Math.PI) * 0.62);
      const sunR = Math.min(W, H) * 0.075;
      const glow = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, sunR * 7);
      glow.addColorStop(0, rgba(A.orb, 0.5));
      glow.addColorStop(0.4, rgba(B.orb, 0.16));
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = orb;
      ctx.beginPath(); ctx.arc(sunX, sunY, sunR, 0, 6.283); ctx.fill();
      if (progress > 0.55) {
        ctx.fillStyle = sky0;
        ctx.beginPath(); ctx.arc(sunX + sunR * 0.42, sunY - sunR * 0.2, sunR * 0.92, 0, 6.283); ctx.fill();
      }

      ctx.globalAlpha = 0.16;
      for (let i = 0; i < 3; i++) {
        const y = H * (0.3 + i * 0.12) + Math.sin(t * 0.2 + i) * 8;
        const hz = ctx.createLinearGradient(0, y - 30, 0, y + 30);
        hz.addColorStop(0, 'rgba(0,0,0,0)');
        hz.addColorStop(0.5, rgba(A.sky[2], 0.5));
        hz.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = hz;
        ctx.fillRect(0, y - 30, W, 60);
      }
      ctx.globalAlpha = 1;

      const dunes = [d0, d1, d2];
      for (let layer = 0; layer < 3; layer++) {
        const off = progress * (60 + layer * 90) + t * (2 + layer * 3);
        ctx.fillStyle = dunes[layer];
        ctx.beginPath();
        ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += 12) ctx.lineTo(x, ridge(x, layer, off));
        ctx.lineTo(W, H);
        ctx.closePath();
        ctx.fill();
        if (layer === 1) {
          const count = coarse ? 4 : 6;
          for (let i = 0; i < count; i++) {
            const cx = ((t * 14 + i * (W / count) + progress * 260) % (W + 220)) - 110;
            const cy = ridge(cx, layer, off) + 2;
            camel(cx, cy, 0.55 + (i % 3) * 0.14, mix(d2, '#000000', 0.35));
          }
        }
      }

      if (lantF > 0.02) {
        for (const l of lanterns) {
          l.y -= l.vy * dt;
          l.x += Math.sin(t * 0.7 + l.ph) * 6 * dt;
          if (l.y < -20) { l.y = H + 20; l.x = Math.random() * W; }
          const a = lantF * (0.5 + 0.5 * Math.sin(t * 2 + l.ph));
          const lg = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.s * 6);
          lg.addColorStop(0, rgba('#e9c46a', 0.55 * a));
          lg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = lg;
          ctx.fillRect(l.x - l.s * 6, l.y - l.s * 6, l.s * 12, l.s * 12);
          ctx.fillStyle = rgba('#ffd479', a);
          ctx.beginPath(); ctx.arc(l.x, l.y, l.s, 0, 6.283); ctx.fill();
        }
      }

      ctx.fillStyle = rgba('#e9c46a', 0.28);
      for (const m of motes) {
        m.x += m.vx * dt; m.y += m.vy * dt;
        if (m.x > W + 10) m.x = -10;
        if (m.y < -10) m.y = H + 10;
        ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, 6.283); ctx.fill();
      }

      if (progress > 0.9 && t > nextBurst) {
        nextBurst = t + 1.4 + Math.random();
        burst(W * (0.15 + Math.random() * 0.7), H * (0.1 + Math.random() * 0.28));
      }
      if (sparks.length) {
        ctx.globalCompositeOperation = 'lighter';
        sparks = sparks.filter((s) => {
          s.life += dt;
          s.vy += 90 * dt;
          s.vx *= 0.985; s.vy *= 0.985;
          s.x += s.vx * dt; s.y += s.vy * dt;
          const a = Math.max(0, 1 - s.life / s.max);
          if (a <= 0) return false;
          ctx.fillStyle = rgba(s.c, a);
          ctx.beginPath(); ctx.arc(s.x, s.y, 1.6 + a * 1.6, 0, 6.283); ctx.fill();
          return true;
        });
        ctx.globalCompositeOperation = 'source-over';
      }

      const vg = ctx.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.25, W / 2, H * 0.5, Math.max(W, H) * 0.78);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, 'rgba(5,3,12,0.62)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W, H);
    };

    const loop = (now: number) => {
      if (!running) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      readProgress();
      draw(dt);
      raf = requestAnimationFrame(loop);
    };

    const onScroll = () => { if (reduced) { readProgress(); draw(0); } };
    const onVis = () => {
      if (document.hidden) { running = false; cancelAnimationFrame(raf); }
      else if (!reduced) { running = true; last = performance.now(); raf = requestAnimationFrame(loop); }
    };
    const onResize = () => { resize(); readProgress(); draw(0); };

    resize();
    readProgress();
    draw(0);
    if (!reduced) raf = requestAnimationFrame(loop);
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('oneiros:ignite', ignite);
    document.addEventListener('visibilitychange', onVis);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('oneiros:ignite', ignite);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 -z-10" aria-hidden="true">
      <canvas ref={ref} className="block h-full w-full" />
      <div className="absolute inset-0 grain-overlay" />
    </div>
  );
}