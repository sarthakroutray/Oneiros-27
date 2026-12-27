'use client';

import { useEffect, useRef, useState } from 'react';

const BHAIRAVI = [293.66, 311.13, 349.23, 392.0, 440.0, 466.16, 523.25];
const PHRASE = [0, 2, 3, 4, 3, 2, 0, -1, 4, 5, 4, 3, 2, 0, -1, -1];
const STEP = 60 / 96 / 2;

export function SoundToggle() {
  const [playing, setPlaying] = useState(false);
  const [want, setWant] = useState(true);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const noiseRef = useRef<AudioBuffer | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const clock = useRef({ next: 0, step: 0 });

  const hit = (t: number, freq: number, dur: number, gain: number, type: OscillatorType = 'sine') => {
    const ctx = ctxRef.current!;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(freq * 0.45, t + dur * 0.7);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(masterRef.current!);
    o.start(t); o.stop(t + dur + 0.02);
  };

  const noise = (t: number, freq: number, q: number, gain: number, dur: number, type: BiquadFilterType) => {
    const ctx = ctxRef.current!;
    const s = ctx.createBufferSource();
    const f = ctx.createBiquadFilter();
    const g = ctx.createGain();
    s.buffer = noiseRef.current;
    f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f).connect(g).connect(masterRef.current!);
    s.start(t); s.stop(t + dur + 0.02);
  };

  const schedule = () => {
    const ctx = ctxRef.current;
    if (!ctx || !masterRef.current || !noiseRef.current) return;
    while (clock.current.next < ctx.currentTime + 0.6) {
      const t = clock.current.next;
      const s = clock.current.step % 8;
      if (s === 0 || s === 3 || s === 6) hit(t, 110, 0.2, 0.5);
      if (s === 2 || s === 4 || s === 7) noise(t, 1800, 4, 0.22, 0.09, 'bandpass');
      if (s % 2 === 1) noise(t, 6500, 1, 0.05, 0.05, 'highpass');
      if (s % 2 === 0) {
        const idx = PHRASE[(clock.current.step / 2) % PHRASE.length];
        if (idx >= 0) {
          const o = ctx.createOscillator();
          const vib = ctx.createOscillator();
          const vg = ctx.createGain();
          const lp = ctx.createBiquadFilter();
          const g = ctx.createGain();
          o.type = 'triangle'; o.frequency.value = BHAIRAVI[idx];
          vib.frequency.value = 5.5; vg.gain.value = 6;
          vib.connect(vg).connect(o.detune);
          lp.type = 'lowpass'; lp.frequency.value = 2400;
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(0.09, t + 0.06);
          g.gain.exponentialRampToValueAtTime(0.001, t + STEP * 1.8);
          o.connect(lp).connect(g).connect(masterRef.current);
          o.start(t); o.stop(t + STEP * 2); vib.start(t); vib.stop(t + STEP * 2);
        }
      }
      clock.current.next += STEP;
      clock.current.step += 1;
    }
  };

  const init = () => {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return false;
    const ctx = new Ctor();
    const master = ctx.createGain();
    master.gain.value = 0.0001;
    master.connect(ctx.destination);
    const drone = ctx.createGain();
    drone.gain.value = 0.05;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 620;
    drone.connect(lp).connect(master);
    [146.83, 220].forEach((f, i) => {
      const o = ctx.createOscillator();
      o.type = 'sine'; o.frequency.value = f; o.detune.value = i ? 5 : -4;
      o.connect(drone); o.start();
    });
    const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    ctxRef.current = ctx; masterRef.current = master; noiseRef.current = buf;
    return true;
  };

    const start = async () => {
    if (!ctxRef.current || ctxRef.current.state === 'closed') {
      if (!init()) return;
    }
    const ctx = ctxRef.current!;
    if (ctx.state === 'suspended') await ctx.resume();
    clock.current.next = ctx.currentTime + 0.1;
    masterRef.current!.gain.cancelScheduledValues(ctx.currentTime);
    masterRef.current!.gain.linearRampToValueAtTime(0.16, ctx.currentTime + 0.6);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(schedule, 250);
    schedule();
    setPlaying(true);
  };

  const stop = () => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    masterRef.current!.gain.cancelScheduledValues(ctx.currentTime);
    masterRef.current!.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
    setPlaying(false);
  };

  useEffect(() => {
    void start();
    const unlock = () => { if (want) void start(); };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    const onHype = () => {
      const ctx = ctxRef.current;
      if (!ctx || ctx.state !== 'running' || !masterRef.current) return;
      const t = ctx.currentTime + 0.01;
      hit(t, 150, 0.28, 0.7);
      noise(t + 0.06, 2600, 3, 0.3, 0.12, 'bandpass');
      noise(t + 0.12, 7000, 1, 0.12, 0.1, 'highpass');
    };
    window.addEventListener('oneiros:hype', onHype);
    const onIntro = () => { if (want) void start(); };
    window.addEventListener('oneiros:intro-start', onIntro);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      window.removeEventListener('oneiros:hype', onHype);
      if (timerRef.current) clearInterval(timerRef.current);
        // Don't close on unmount — gesture unlock may fire after
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggle = () => {
    if (playing) { setWant(false); stop(); }
    else { setWant(true); void start(); }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={playing}
      aria-label={playing ? 'Mute all festival sound' : 'Unmute festival sound'}
      title={playing ? 'Mute all sound' : 'Play the folk loop'}
      className="fixed right-4 top-4 z-[45] flex items-center gap-2.5 rounded-full border border-saffron/50 bg-indigo/90 px-4 py-2 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.9)] backdrop-blur-md transition hover:border-saffron hover:bg-indigo"
    >
      <span className="flex h-4 items-end gap-0.5" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`w-0.5 origin-bottom rounded-full ${playing ? 'animate-eq bg-saffron' : 'scale-y-50 bg-cream/40'}`} style={{ height: 16, animationDelay: `${i * 0.12}s` }} />
        ))}
      </span>
      <span className="font-accent text-[10px] font-bold uppercase tracking-[0.2em] text-desert-sand">
        {playing ? 'Sound on' : 'Sound off'}
      </span>
    </button>
  );
}