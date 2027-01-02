'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { Countdown } from '@/components/fest-visuals';
import { LiveCounter } from '@/components/live-counter';
import { KineticText, Magnetic } from '@/components/kinetic';

type RGB = [number, number, number];

const SKY: { at: number; top: RGB; mid: RGB; low: RGB; sun: RGB; haze: RGB }[] = [
  { at: 0.00, top: [58, 96, 168], mid: [150, 168, 206], low: [232, 206, 168], sun: [255, 250, 226], haze: [236, 214, 178] },
  { at: 0.34, top: [78, 74, 152], mid: [206, 122, 96], low: [252, 176, 106], sun: [255, 214, 138], haze: [246, 182, 124] },
  { at: 0.62, top: [46, 30, 78], mid: [166, 58, 84], low: [244, 108, 62], sun: [255, 122, 54], haze: [212, 106, 82] },
  { at: 0.82, top: [18, 12, 40], mid: [72, 26, 74], low: [148, 44, 74], sun: [214, 66, 62], haze: [110, 44, 70] },
  { at: 1.00, top: [6, 5, 16], mid: [22, 14, 44], low: [52, 20, 56], sun: [90, 30, 54], haze: [40, 22, 52] },
];

const DUNE_TINT: RGB[] = [
  [214, 176, 132], [186, 132, 100], [150, 94, 82], [110, 62, 68], [66, 36, 52], [26, 16, 32],
];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix = (a: RGB, b: RGB, t: number): RGB => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const css = (c: RGB, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);
const smooth = (e0: number, e1: number, x: number) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

function skyAt(p: number) {
  let i = 0;
  while (i < SKY.length - 2 && p > SKY[i + 1].at) i++;
  const a = SKY[i], b = SKY[i + 1];
  const t = clamp01((p - a.at) / (b.at - a.at));
  return {
    top: mix(a.top, b.top, t), mid: mix(a.mid, b.mid, t), low: mix(a.low, b.low, t),
    sun: mix(a.sun, b.sun, t), haze: mix(a.haze, b.haze, t),
  };
}

function rnd(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function grainTile(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 140; c.height = 140;
  const g = c.getContext('2d');
  if (!g) return c;
  const img = g.createImageData(140, 140);
  const r = rnd(77123);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 110 + r() * 145;
    img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return c;
}

function camel(g: CanvasRenderingContext2D, x: number, y: number, s: number, phase: number, tint: string) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.fillStyle = tint;
  g.beginPath();
  g.moveTo(-16, 0);
  g.quadraticCurveTo(-13, -9, -7, -8);
  g.quadraticCurveTo(-4, -16, 0, -8);
  g.quadraticCurveTo(5, -17, 9, -8);
  g.quadraticCurveTo(15, -8, 16, -1);
  g.lineTo(19, -9);
  g.quadraticCurveTo(22, -14, 25, -12);
  g.lineTo(27, -10);
  g.lineTo(24, -8);
  g.lineTo(22, -1);
  g.quadraticCurveTo(20, 2, 16, 2);
  g.lineTo(-14, 2);
  g.closePath();
  g.fill();
  const sw = Math.sin(phase) * 3.4;
  const sw2 = Math.sin(phase + Math.PI) * 3.4;
  g.strokeStyle = tint;
  g.lineWidth = 1.9;
  g.lineCap = 'round';
  [[-11, sw], [-6, sw2], [8, sw2], [13, sw]].forEach(([lx, d]) => {
    g.beginPath(); g.moveTo(lx, 1); g.lineTo(lx + d, 11); g.stroke();
  });
  g.beginPath(); g.moveTo(24, -12); g.lineTo(24, -17); g.stroke();
  g.restore();
}

function gate(
  g: CanvasRenderingContext2D, cx: number, baseY: number, w: number, h: number,
  p: number, posterA: HTMLImageElement | null, posterB: HTMLImageElement | null, night: number,
) {
  const wallW = w * 0.30;
  const openW = w * 0.30;
  const body = `rgb(${lerp(212, 92, night) | 0},${lerp(114, 44, night) | 0},${lerp(106, 62, night) | 0})`;
  const trim = `rgb(${lerp(232, 120, night) | 0},${lerp(145, 62, night) | 0},${lerp(138, 82, night) | 0})`;
  const gold = `rgb(${lerp(233, 176, night) | 0},${lerp(196, 128, night) | 0},${lerp(106, 72, night) | 0})`;

  g.fillStyle = body;
  g.fillRect(cx - openW / 2 - wallW, baseY - h, wallW, h);
  g.fillRect(cx + openW / 2, baseY - h, wallW, h);
  g.fillRect(cx - openW / 2, baseY - h, openW, h * 0.26);

  g.fillStyle = trim;
  g.fillRect(cx - openW / 2 - wallW, baseY - h - h * 0.035, wallW * 2 + openW, h * 0.035);

  const archR = openW / 2;
  const archY = baseY - h * 0.74;
  g.lineWidth = Math.max(2, w * 0.006);
  for (let i = 0; i < 15; i++) {
    const a = Math.PI * (i / 14);
    g.beginPath();
    g.arc(cx + Math.cos(a) * archR, archY - Math.sin(a) * archR * 0.62, w * 0.008, 0, Math.PI * 2);
    g.fillStyle = trim; g.fill();
  }

  [-1, 1].forEach((side) => {
    const px = cx + side * (openW / 2 + wallW * 0.5);
    g.fillStyle = `rgba(${lerp(230, 120, night) | 0},${lerp(57, 30, night) | 0},${lerp(70, 46, night) | 0},0.9)`;
    g.fillRect(px - wallW * 0.30, baseY - h * 0.72, wallW * 0.60, h * 0.52);
    const img = side < 0 ? posterA : posterB;
    const pw = wallW * 0.52, ph = pw * 1.25;
    const py = baseY - h * 0.68;
    if (img && img.complete && img.naturalWidth > 0) {
      g.save();
      g.globalAlpha = 0.96;
      g.drawImage(img, px - pw / 2, py, pw, ph);
      g.restore();
      g.strokeStyle = gold; g.lineWidth = 1.5;
      g.strokeRect(px - pw / 2, py, pw, ph);
    } else {
      g.fillStyle = gold; g.globalAlpha = 0.5;
      g.fillRect(px - pw / 2, py, pw, ph);
      g.globalAlpha = 1;
    }
  });

  const bulbs = 16;
  for (let i = 0; i < bulbs; i++) {
    const t = i / (bulbs - 1);
    const bx = cx - openW / 2 + t * openW;
    const by = baseY - h * 0.70 + Math.sin(t * Math.PI) * h * 0.05;
    const glow = 0.35 + night * 0.65;
    g.fillStyle = `rgba(255,196,110,${glow})`;
    g.beginPath(); g.arc(bx, by, w * 0.0045, 0, Math.PI * 2); g.fill();
    if (night > 0.3) {
      g.fillStyle = `rgba(255,170,80,${(night - 0.3) * 0.28})`;
      g.beginPath(); g.arc(bx, by, w * 0.016, 0, Math.PI * 2); g.fill();
    }
  }

  [-0.5, 0, 0.5].forEach((k) => {
    const dx = cx + k * openW * 0.8;
    const dy = baseY - h - h * 0.035;
    g.fillStyle = gold;
    g.beginPath(); g.arc(dx, dy, w * 0.016, Math.PI, 0); g.fill();
    g.beginPath(); g.moveTo(dx, dy - w * 0.016); g.lineTo(dx, dy - w * 0.034); g.strokeStyle = gold; g.lineWidth = 2; g.stroke();
  });

  const flagCols = ['#ff6b35', '#e63946', '#2a9d8f', '#e9c46a', '#ff2e88'];
  const span = openW + wallW * 2;
  for (let i = 0; i < 22; i++) {
    const t = i / 21;
    const fx = cx - span / 2 + t * span;
    const fy = baseY - h - h * 0.09 + Math.sin(t * Math.PI) * h * 0.035 + Math.sin(p * 9 + i) * 2;
    g.fillStyle = flagCols[i % flagCols.length];
    g.globalAlpha = 0.85;
    g.beginPath(); g.moveTo(fx - w * 0.006, fy); g.lineTo(fx + w * 0.006, fy); g.lineTo(fx, fy + h * 0.045); g.closePath(); g.fill();
    g.globalAlpha = 1;
  }
}

export function Arrival() {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageA = useRef<HTMLDivElement>(null);
  const stageB = useRef<HTMLDivElement>(null);
  const stageC = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const sticky = stickyRef.current;
    const canvas = canvasRef.current;
    if (!section || !sticky || !canvas) return;
    const g = canvas.getContext('2d', { alpha: false });
    if (!g) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;

    const posterA = new Image(); posterA.src = '/oneiros-genz-poster.png';
    const posterB = new Image(); posterB.src = '/MUJ_typography.png';

    const grain = g.createPattern(grainTile(), 'repeat');
    const r = rnd(20270219);

    let w = 0, h = 0, dpr = 1;
    let ridges: Path2D[] = [];
    let stars: { x: number; y: number; r: number; ph: number }[] = [];
    let dust: { x: number; y: number; r: number; sp: number; ph: number }[] = [];
    let lanterns: { x: number; y: number; r: number; sp: number }[] = [];

    const build = () => {
      const rect = sticky.getBoundingClientRect();
      w = Math.max(320, rect.width);
      h = Math.max(360, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.6 : 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;

      ridges = DUNE_TINT.map((_, i) => {
        const path = new Path2D();
        const baseY = h * (0.50 + i * 0.085);
        const amp = h * (0.030 + i * 0.016);
        const span = w * 2.2;
        path.moveTo(-w * 0.6, h + 10);
        for (let x = -w * 0.6; x <= span; x += 10) {
          const u = x / w;
          const y = baseY
            + Math.sin(u * (1.1 + i * 0.42) + i * 2.1) * amp
            + Math.sin(u * (2.7 + i * 0.9) + i * 1.3) * amp * 0.42
            + Math.sin(u * (5.3 + i * 1.7)) * amp * 0.16;
          path.lineTo(x, y);
        }
        path.lineTo(span, h + 10);
        path.closePath();
        return path;
      });

      const starCount = coarse ? 130 : 240;
      stars = Array.from({ length: starCount }, () => ({
        x: r() * w, y: r() * h * 0.62, r: 0.4 + r() * 1.5, ph: r() * 6.28,
      }));
      const dustCount = coarse ? 46 : 110;
      dust = Array.from({ length: dustCount }, () => ({
        x: r() * w, y: h * 0.35 + r() * h * 0.65, r: 0.5 + r() * 2.1, sp: 0.2 + r() * 0.9, ph: r() * 6.28,
      }));
      lanterns = Array.from({ length: coarse ? 12 : 22 }, () => ({
        x: r() * w, y: h * (0.55 + r() * 0.5), r: 1.6 + r() * 3.2, sp: 0.25 + r() * 0.7,
      }));
    };
    build();

    const ro = new ResizeObserver(build);
    ro.observe(sticky);

    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.01 });
    io.observe(section);
    const onVis = () => { visible = !document.hidden; };
    document.addEventListener('visibilitychange', onVis);

    let raf = 0;
    const t0 = performance.now();
    let eased = 0;

    const paint = (p: number, time: number) => {
      const sky = skyAt(p);
      const night = smooth(0.52, 0.92, p);

      g.setTransform(dpr, 0, 0, dpr, 0, 0);

      const grad = g.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, css(sky.top));
      grad.addColorStop(0.46, css(sky.mid));
      grad.addColorStop(0.78, css(sky.low));
      grad.addColorStop(1, css(mix(sky.low, [10, 6, 18], 0.55)));
      g.fillStyle = grad;
      g.fillRect(0, 0, w, h);

      if (night > 0.02) {
        for (const s of stars) {
          const tw = 0.55 + 0.45 * Math.sin(time * 1.6 + s.ph);
          g.fillStyle = `rgba(255,246,224,${night * tw * 0.9})`;
          g.beginPath(); g.arc(s.x, s.y, s.r, 0, Math.PI * 2); g.fill();
        }
      }

      const sunT = clamp01(p / 0.80);
      const sunX = w * (0.22 + sunT * 0.60);
      const sunY = h * (0.20 + Math.pow(sunT, 1.7) * 0.52);
      const sunR = Math.min(w, h) * (0.055 + sunT * 0.030);
      const sunA = 1 - smooth(0.74, 0.86, p);
      if (sunA > 0.01) {
        const halo = g.createRadialGradient(sunX, sunY, 0, sunX, sunY, sunR * 7);
        halo.addColorStop(0, css(sky.sun, 0.42 * sunA));
        halo.addColorStop(0.35, css(sky.sun, 0.12 * sunA));
        halo.addColorStop(1, css(sky.sun, 0));
        g.fillStyle = halo;
        g.fillRect(0, 0, w, h);
        g.fillStyle = css(sky.sun, sunA);
        g.beginPath(); g.arc(sunX, sunY, sunR, 0, Math.PI * 2); g.fill();
      }
      if (night > 0.35) {
        const mx = w * 0.78, my = h * 0.16, mr = Math.min(w, h) * 0.032;
        const ma = smooth(0.35, 0.75, night);
        const mg = g.createRadialGradient(mx, my, 0, mx, my, mr * 6);
        mg.addColorStop(0, `rgba(226,232,255,${0.22 * ma})`);
        mg.addColorStop(1, 'rgba(226,232,255,0)');
        g.fillStyle = mg; g.fillRect(0, 0, w, h);
        g.fillStyle = `rgba(238,242,255,${ma})`;
        g.beginPath(); g.arc(mx, my, mr, 0, Math.PI * 2); g.fill();
        g.fillStyle = css(sky.top, ma);
        g.beginPath(); g.arc(mx + mr * 0.42, my - mr * 0.22, mr * 0.92, 0, Math.PI * 2); g.fill();
      }

      const rise = smooth(0.30, 0.74, p);
      const gateW = w * (0.62 + rise * 0.34);
      const gateH = h * (0.34 + rise * 0.26);
      const gateBase = h * (0.80 + rise * 0.14);
      const gateAlpha = smooth(0.22, 0.44, p);

      for (let i = 0; i < ridges.length; i++) {
        const depth = i / (ridges.length - 1);
        const off = -p * w * (0.10 + depth * 0.62);
        const tint = mix(DUNE_TINT[i], [8, 5, 16], night * 0.72);
        g.save();
        g.translate(off, 0);
        g.fillStyle = css(tint);
        g.fill(ridges[i]);
        g.restore();

        if (i === 2 && gateAlpha > 0.01) {
          g.save();
          g.globalAlpha = gateAlpha;
          gate(g, w * 0.5 - p * w * 0.06, gateBase, gateW, gateH, p, posterA, posterB, night);
          g.restore();
        }

        if (i === 3) {
          const cx0 = w * 0.16 - p * w * 0.34;
          const cy = h * (0.50 + 3 * 0.085) + h * 0.012;
          const tintC = css(mix([28, 18, 26], [4, 3, 10], night), 0.92);
          for (let k = 0; k < 5; k++) {
            camel(g, cx0 + k * w * 0.085, cy + Math.sin(k * 1.7) * 3, Math.min(w, h) * 0.0026, time * 3.1 + k * 0.9, tintC);
          }
        }

        const hazeA = (1 - depth) * 0.16 * (1 - night * 0.5);
        if (hazeA > 0.005) {
          const hz = g.createLinearGradient(0, h * (0.44 + i * 0.075), 0, h * (0.62 + i * 0.085));
          hz.addColorStop(0, css(sky.haze, 0));
          hz.addColorStop(0.5, css(sky.haze, hazeA));
          hz.addColorStop(1, css(sky.haze, 0));
          g.fillStyle = hz;
          g.fillRect(0, h * (0.40 + i * 0.07), w, h * 0.28);
        }
      }

      if (night > 0.25) {
        for (const l of lanterns) {
          const ly = ((l.y - time * 9 * l.sp) % (h * 0.9) + h * 0.9) % (h * 0.9);
          const a = smooth(0.25, 0.7, night) * 0.85;
          const lg = g.createRadialGradient(l.x, ly, 0, l.x, ly, l.r * 9);
          lg.addColorStop(0, `rgba(255,186,96,${a * 0.5})`);
          lg.addColorStop(1, 'rgba(255,186,96,0)');
          g.fillStyle = lg;
          g.beginPath(); g.arc(l.x, ly, l.r * 9, 0, Math.PI * 2); g.fill();
          g.fillStyle = `rgba(255,214,150,${a})`;
          g.beginPath(); g.arc(l.x, ly, l.r, 0, Math.PI * 2); g.fill();
        }
      }

      for (const d of dust) {
        const dx = (d.x + time * 13 * d.sp) % (w + 40) - 20;
        const dy = d.y + Math.sin(time * 0.7 + d.ph) * 9;
        g.fillStyle = `rgba(255,226,186,${0.05 + 0.13 * Math.abs(Math.sin(time + d.ph))})`;
        g.beginPath(); g.arc(dx, dy, d.r, 0, Math.PI * 2); g.fill();
      }

      if (grain) {
        g.globalCompositeOperation = 'overlay';
        g.globalAlpha = 0.14;
        g.fillStyle = grain;
        g.fillRect(0, 0, w, h);
        g.globalCompositeOperation = 'source-over';
        g.globalAlpha = 1;
      }

      const vig = g.createRadialGradient(w / 2, h * 0.52, Math.min(w, h) * 0.28, w / 2, h * 0.52, Math.max(w, h) * 0.80);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, `rgba(0,0,0,${0.42 + night * 0.24})`);
      g.fillStyle = vig;
      g.fillRect(0, 0, w, h);
    };

    const overlay = (p: number) => {
      const a = 1 - smooth(0.10, 0.26, p);
      const b = smooth(0.24, 0.38, p) * (1 - smooth(0.56, 0.70, p));
      const c = smooth(0.70, 0.88, p);
      if (stageA.current) {
        stageA.current.style.opacity = String(a);
        stageA.current.style.transform = `translate3d(0,${(1 - a) * -26}px,0)`;
        stageA.current.style.pointerEvents = a > 0.5 ? 'auto' : 'none';
      }
      if (stageB.current) {
        stageB.current.style.opacity = String(b);
        stageB.current.style.transform = `translate3d(0,${(1 - b) * 30}px,0)`;
        stageB.current.style.pointerEvents = b > 0.5 ? 'auto' : 'none';
      }
      if (stageC.current) {
        stageC.current.style.opacity = String(c);
        stageC.current.style.transform = `translate3d(0,${(1 - c) * 34}px,0) scale(${0.96 + c * 0.04})`;
        stageC.current.style.pointerEvents = c > 0.5 ? 'auto' : 'none';
      }
      if (cueRef.current) cueRef.current.style.opacity = String(1 - smooth(0.02, 0.14, p));
      if (barRef.current) barRef.current.style.width = `${p * 100}%`;
    };

    if (reduced) {
      paint(0.86, 0);
      overlay(1);
      return () => { ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', onVis); };
    }

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const time = (now - t0) / 1000;
      if (!visible) return;
      const rect = section.getBoundingClientRect();
      const total = section.offsetHeight - window.innerHeight;
      const raw = total > 0 ? clamp01(-rect.top / total) : 0;
      eased += (raw - eased) * 0.14;
      paint(eased, time);
      overlay(eased);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="prologue"
      data-chapter="0"
      className="relative h-[420vh]"
      aria-label="Arrival at Oneiros 2027"
    >
      <div ref={stickyRef} className="sticky top-0 h-[100svh] overflow-hidden">
        <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />

        <div className="pointer-events-none absolute inset-0 grain-overlay" aria-hidden="true" />

        <div ref={stageA} className="absolute inset-x-0 top-[18svh] px-6 text-center will-change-transform">
          <p className="font-accent text-[11px] font-black uppercase tracking-[0.42em] text-paper/85 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
            Manipal University Jaipur
          </p>
          <p className="mt-5 font-display text-4xl text-paper drop-shadow-[0_4px_14px_rgba(0,0,0,0.85)] sm:text-6xl">
            पधारो म्हारे देस
          </p>
          <p className="mx-auto mt-5 max-w-md font-serif text-base italic text-paper/80 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] sm:text-lg">
            One kilometre to go. Walk it with us.
          </p>
        </div>

        <div ref={stageB} className="absolute inset-x-0 top-[22svh] px-6 text-center opacity-0 will-change-transform">
          <h2 className="font-display text-4xl uppercase leading-none text-paper drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)] sm:text-7xl">
            Three days.<br />One caravan.
          </h2>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
            <span className="price-chip">In-House · ₹0 minor events</span>
            <span className="price-chip price-chip-alt">Outhouse · ₹249 + stay &amp; Wi-Fi</span>
          </div>
        </div>

        <div ref={stageC} className="absolute inset-x-0 top-[14svh] flex flex-col items-center px-5 text-center opacity-0 will-change-transform">
          <span className="stamp-chip border-paper/70 text-paper">Cultural Fest · 19–21 Feb 2027</span>
          <h1 className="mt-4 font-display uppercase leading-[0.84] text-paper">
            <KineticText text="ONEIROS" className="block text-[17vw] leading-[0.84] drop-shadow-[0_6px_0_rgba(0,0,0,0.55)] sm:text-[13vw] lg:text-[10rem]" />
            <span className="mt-2 flex flex-wrap items-center justify-center gap-3">
              <KineticText text="2027" delay={280} className="block text-[11vw] text-acid drop-shadow-[0_5px_0_rgba(0,0,0,0.55)] sm:text-[8vw] lg:text-[5.5rem]" />
              <span className="ink-block -rotate-1 px-4 py-2 font-accent text-sm font-black uppercase tracking-[0.22em] sm:text-lg">Cultural Fest</span>
            </span>
          </h1>

          <div className="mt-7 flex flex-col items-center gap-5 sm:flex-row sm:gap-6">
            <Magnetic>
              <Link href="/events" className="block rounded-full bg-acid px-10 py-4 font-accent text-sm font-black uppercase tracking-[0.2em] text-ink shadow-[6px_6px_0_rgba(255,90,31,0.9)] transition hover:-translate-y-0.5">
                Register now →
              </Link>
            </Magnetic>
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
              <Link href="/map" className="font-accent text-xs font-bold uppercase tracking-[0.2em] text-paper/85 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] transition hover:text-acid">Enter the 3D Map</Link>
              <Link href="/dashboard" className="font-accent text-xs font-bold uppercase tracking-[0.2em] text-paper/85 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] transition hover:text-acid">My Caravan</Link>
            </div>
          </div>

          <div className="mt-8 -rotate-1 rounded-2xl bg-ink/85 px-5 py-4 backdrop-blur-sm">
            <Countdown />
          </div>

          <div className="mt-6">
            <LiveCounter />
          </div>
        </div>

        <div ref={cueRef} className="pointer-events-none absolute inset-x-0 bottom-10 flex flex-col items-center gap-3">
          <p className="font-accent text-[10px] font-black uppercase tracking-[0.34em] text-paper/70 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
            Scroll to walk
          </p>
          <span className="h-10 w-px bg-gradient-to-b from-paper/70 to-transparent" />
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-paper/10">
          <div ref={barRef} className="h-full bg-gradient-to-r from-riso-orange via-riso-magenta to-acid" style={{ width: '0%' }} />
        </div>
      </div>
    </section>
  );
}