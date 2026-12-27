'use client';

import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { Canvas } from '@react-three/fiber';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useIntro } from '@/lib/intro-context';
import { useScrollLock } from '@/lib/use-scroll-lock';
import { GullyPanel } from './gully-panels';
import type { ShopId, TouchInput } from './intro-scene';

const IntroScene = dynamic(() => import('./intro-scene').then((m) => m.IntroScene), { ssr: false, loading: () => null });

const AFTERMOVIE_SRC = '/Oneiros-2024-Official.mp4';
const BOOT_MS = 4200;
const START_CAM_Z = 12;

const SHOP_LABEL: Record<ShopId, string> = {
  posters: 'Events', sponsors: 'Sponsors', merch: 'Campus Map', memories: 'Live Now', aftermovie: 'Aftermovie',
};

type Phase = 'boot' | 'gate' | 'roam';
type Zoom = 'idle' | 'enter' | 'open';

function ChaiLoader({ boot }: { boot: number }) {
  const level = 118 - boot * 0.62;
  return (
    <svg viewBox="0 0 120 140" className="mx-auto h-40 w-36 sm:h-44 sm:w-40" aria-hidden="true">
      <defs>
        <linearGradient id="chai" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e9c46a" />
          <stop offset="100%" stopColor="#c24a2a" />
        </linearGradient>
        <clipPath id="cup"><path d="M40 55 L80 55 L73 122 L47 122 Z" /></clipPath>
      </defs>
      <path className="animate-steam" d="M52 44 q4 -8 0 -14 q-4 -6 0 -12" fill="none" stroke="#e9e5d3" strokeWidth="2" strokeLinecap="round" />
      <path className="animate-steam" style={{ animationDelay: '0.9s' }} d="M66 44 q-4 -8 0 -14 q4 -6 0 -12" fill="none" stroke="#e9e5d3" strokeWidth="2" strokeLinecap="round" />
      <path className="animate-pour" d="M60 0 q3 14 0 26 q-3 12 0 26" fill="none" stroke="#e9c46a" strokeWidth="3" strokeLinecap="round" strokeDasharray="6 5" />
      <g clipPath="url(#cup)">
        <rect x="38" y={level} width="44" height={Math.max(0, 124 - level)} fill="url(#chai)" />
      </g>
      <path d="M40 55 L80 55 L73 122 L47 122 Z" fill="none" stroke="#f0e7d6" strokeWidth="2.5" strokeLinejoin="round" />
      <ellipse cx="60" cy="55" rx="20" ry="4" fill="none" stroke="#f0e7d6" strokeWidth="2.5" />
      <ellipse cx="60" cy="126" rx="26" ry="5" fill="#a8544d" />
    </svg>
  );
}

function PadButton({ label, onPress, onRelease }: { label: string; onPress: () => void; onRelease: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      onPointerDown={(e) => { e.preventDefault(); onPress(); }}
      onPointerUp={onRelease}
      onPointerLeave={onRelease}
      onPointerCancel={onRelease}
      onContextMenu={(e) => e.preventDefault()}
      className="grid h-12 w-12 select-none place-items-center rounded-2xl border border-saffron/50 bg-indigo/80 font-accent text-lg text-saffron backdrop-blur active:bg-saffron active:text-indigo"
    >
      {label}
    </button>
  );
}

export function IntroExperience() {
  const { running, finish } = useIntro();
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>('boot');
  const [boot, setBoot] = useState(0);
  const [walk, setWalk] = useState(0);
  const [ready, setReady] = useState(false);
  const [nearShop, setNearShop] = useState<ShopId | null>(null);
  const [openShop, setOpenShop] = useState<ShopId | null>(null);
  const [zoom, setZoom] = useState<Zoom>('idle');
  const [wallVideo, setWallVideo] = useState<HTMLVideoElement | null>(null);
  const [enterNow, setEnterNow] = useState(false);
  const [isTouch, setIsTouch] = useState(false);
  const [playerMuted, setPlayerMuted] = useState(false);
  const [needsSound, setNeedsSound] = useState(false);
  const [playerError, setPlayerError] = useState(false);

  const raf = useRef(0);
  const playerVideo = useRef<HTMLVideoElement | null>(null);
  const wallScreen = useRef<{ x: number; y: number } | null>(null);
  const startTransform = useRef('translate(0,0) scale(0.2)');
  const touchInput = useRef<TouchInput>({ fwd: 0, strafe: 0, turn: 0 });

  useScrollLock(running);

  useEffect(() => {
    setIsTouch(window.matchMedia('(pointer: coarse)').matches);
  }, []);

  useEffect(() => {
    if (!running) {
      setPhase('boot'); setBoot(0); setWalk(0); setOpenShop(null); setZoom('idle');
      setEnterNow(false); setNeedsSound(false); setPlayerError(false); setPlayerMuted(false);
      touchInput.current = { fwd: 0, strafe: 0, turn: 0 };
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { finish(); return; }
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / BOOT_MS);
      setBoot(Math.round((1 - Math.pow(1 - p, 2.2)) * 100));
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    void document.fonts.ready.then(() => setReady(true));
    return () => cancelAnimationFrame(raf.current);
  }, [running, finish]);

  useEffect(() => {
    if (running && ready && boot >= 100 && phase === 'boot') setPhase('gate');
  }, [running, ready, boot, phase]);

  /* wall loop: always muted, feeds the 3D screen texture */
  useEffect(() => {
    if (!wallVideo) return;
    wallVideo.muted = true;
    if (zoom === 'idle') void wallVideo.play().catch(() => undefined);
    else wallVideo.pause();
  }, [wallVideo, zoom]);

  const openAftermovie = useCallback(() => {
    const w = wallScreen.current;
    startTransform.current = w
      ? `translate(${w.x - window.innerWidth / 2}px, ${w.y - window.innerHeight / 2}px) scale(0.16)`
      : 'translate(0,0) scale(0.2)';
    setNeedsSound(false);
    setPlayerError(false);
    setPlayerMuted(false);
    setZoom('enter');
  }, []);

  const closeAftermovie = useCallback(() => setZoom('idle'), []);

  /* player: own element, seeded from the wall's playhead, sound started inside the gesture */
  useEffect(() => {
    if (zoom !== 'enter') return;
    const id = window.setTimeout(() => setZoom('open'), 40);
    const v = playerVideo.current;
    if (v) {
      const wall = wallVideo;
      if (wall && Number.isFinite(wall.currentTime) && wall.duration > 0) {
        try { v.currentTime = wall.currentTime % wall.duration; } catch { /* seek before metadata */ }
      }
      v.muted = false;
      v.volume = 1;
      void v.play().then(() => setNeedsSound(false)).catch(() => {
        v.muted = true;
        setPlayerMuted(true);
        setNeedsSound(true);
        void v.play().catch(() => undefined);
      });
    }
    return () => window.clearTimeout(id);
  }, [zoom, wallVideo]);

  useEffect(() => {
    if (zoom === 'idle') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); closeAftermovie(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoom, closeAftermovie]);

  const enableSound = () => {
    const v = playerVideo.current;
    if (!v) return;
    v.muted = false;
    v.volume = 1;
    setPlayerMuted(false);
    setNeedsSound(false);
    void v.play().catch(() => undefined);
  };

  const togglePlayerMute = () => {
    const v = playerVideo.current;
    if (!v) return;
    const next = !v.muted;
    v.muted = next;
    setPlayerMuted(next);
    if (!next) { setNeedsSound(false); void v.play().catch(() => undefined); }
  };

  const onGateDone = useCallback(() => setPhase('roam'), []);
  const onOpenShop = useCallback((id: ShopId) => setOpenShop(id), []);
  const onNearShop = useCallback((id: ShopId | null) => setNearShop(id), []);

  if (!running || pathname !== '/') return null;

  const zoomStyle: React.CSSProperties = {
    transform: zoom === 'open' ? 'translate(0,0) scale(1)' : startTransform.current,
    opacity: zoom === 'open' ? 1 : 0.35,
    transition: 'transform 620ms cubic-bezier(0.16,1,0.3,1), opacity 380ms ease',
    transformOrigin: 'center center',
  };

  const interact = () => {
    if (!nearShop) return;
    if (nearShop === 'aftermovie') openAftermovie();
    else onOpenShop(nearShop);
  };

  const setTouch = (patch: Partial<TouchInput>) => {
    touchInput.current = { ...touchInput.current, ...patch };
  };

  return (
    <div className="fixed inset-0 z-[100] bg-[#0d0a14]" role="dialog" aria-modal="true" aria-label="Oneiros 2027 gully intro">
      <div className="absolute inset-0 animate-twinkle backdrop-stars opacity-60" aria-hidden="true" />

      {/* wall loop element — never moved, never unmuted, feeds the VideoTexture */}
      <div className="pointer-events-none fixed left-0 top-0 h-1 w-1 overflow-hidden opacity-0" aria-hidden="true">
        <video
          ref={setWallVideo}
          src={AFTERMOVIE_SRC}
          muted
          loop
          playsInline
          autoPlay
          preload="auto"
          className="h-full w-full object-cover"
        />
      </div>

      {phase !== 'boot' && (
        <div className="absolute inset-0">
          <Canvas
            camera={{ position: [0, 4.2, START_CAM_Z], fov: 75 }}
            dpr={isTouch ? [1, 1.5] : [1, 2]}
            gl={{ antialias: true, powerPreference: 'high-performance' }}
          >
            <IntroScene
              mode={phase === 'gate' ? 'gate' : 'roam'}
              paused={openShop !== null || zoom !== 'idle'}
              lite={isTouch}
              enterNow={enterNow}
              touchInput={touchInput}
              onProgress={(p) => setWalk(Math.round(p * 100))}
              onGateDone={onGateDone}
              onNearShop={onNearShop}
              onOpenShop={onOpenShop}
              onOpenAftermovie={openAftermovie}
              videoEl={wallVideo}
              wallScreenRef={wallScreen}
            />
          </Canvas>
        </div>
      )}

      {phase === 'boot' && (
        <div className="relative z-10 grid h-full place-items-center px-6 text-center">
          <div className="w-full max-w-md space-y-6">
            <ChaiLoader boot={boot} />
            <div>
              <p className="font-accent text-[11px] font-semibold uppercase tracking-[0.4em] text-saffron">Manipal University Jaipur</p>
              <h1 className="mt-3 font-display text-5xl uppercase leading-none text-desert-sand poster-shadow sm:text-6xl">Oneiros</h1>
            </div>
            <div className="space-y-3">
              <div className="relative h-1.5 overflow-hidden rounded-full bg-cream/10">
                <div className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-marigold via-saffron to-rani transition-[width] duration-150" style={{ width: `${boot}%` }} />
              </div>
              <div className="flex justify-between font-accent text-[10px] uppercase tracking-[0.24em] text-cream/50">
                <span>{ready ? 'Pouring the chai' : 'Warming the milk'}</span>
                <span className="tabular-nums text-saffron">{boot}%</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {phase === 'gate' && (
        <div className="absolute inset-x-0 bottom-0 z-10 px-6 pb-8 text-center pb-safe">
          <p className="font-accent text-xs font-bold uppercase tracking-[0.34em] text-saffron animate-pulse">Scroll or W to walk in ↓</p>
          <div className="relative mx-auto mt-4 h-1 max-w-xs overflow-hidden rounded-full bg-cream/10">
            <div className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-marigold to-saffron transition-[width] duration-150" style={{ width: `${walk}%` }} />
          </div>
          <button
            type="button"
            onClick={() => setEnterNow(true)}
            className="mt-5 rounded-full border border-saffron/60 bg-indigo/80 px-6 py-2.5 font-accent text-[11px] font-bold uppercase tracking-[0.2em] text-saffron backdrop-blur transition hover:bg-saffron hover:text-indigo"
          >
            Walk in →
          </button>
        </div>
      )}

      {phase === 'roam' && zoom === 'idle' && !openShop && (
        <div className="absolute inset-x-0 bottom-0 z-10 px-4 pb-5 text-center pb-safe">
          {nearShop && (
            <button type="button" onClick={interact}
              className="mb-3 inline-block animate-pop rounded-full border border-saffron/60 bg-indigo/85 px-6 py-2.5 font-accent text-[11px] font-bold uppercase tracking-[0.2em] text-saffron shadow-[0_0_20px_rgba(233,196,106,0.35)] backdrop-blur transition hover:bg-saffron hover:text-indigo">
              {isTouch ? 'Tap' : 'Press F'} · {SHOP_LABEL[nearShop]}
            </button>
          )}
          {!isTouch && (
            <p className="font-accent text-[10px] uppercase tracking-[0.26em] text-cream/45">
              W / ↑ walk · S / ↓ step back · A D slide sideways · Q E or drag to turn · F enter
            </p>
          )}
        </div>
      )}

      {phase === 'roam' && isTouch && zoom === 'idle' && !openShop && (
        <>
          <div className="absolute bottom-24 left-4 z-20 grid grid-cols-3 gap-1.5">
            <span />
            <PadButton label="↑" onPress={() => setTouch({ fwd: 1 })} onRelease={() => setTouch({ fwd: 0 })} />
            <span />
            <PadButton label="←" onPress={() => setTouch({ strafe: -1 })} onRelease={() => setTouch({ strafe: 0 })} />
            <PadButton label="↓" onPress={() => setTouch({ fwd: -1 })} onRelease={() => setTouch({ fwd: 0 })} />
            <PadButton label="→" onPress={() => setTouch({ strafe: 1 })} onRelease={() => setTouch({ strafe: 0 })} />
          </div>
          <div className="absolute bottom-24 right-4 z-20 flex gap-1.5">
            <PadButton label="⟲" onPress={() => setTouch({ turn: 1 })} onRelease={() => setTouch({ turn: 0 })} />
            <PadButton label="⟳" onPress={() => setTouch({ turn: -1 })} onRelease={() => setTouch({ turn: 0 })} />
          </div>
        </>
      )}

      {/* Aftermovie player: fixed-height frame so header, whole picture and footer always fit */}
      {zoom !== 'idle' && (
        <div className="fixed inset-0 z-[200] grid place-items-center bg-black/60 p-3 backdrop-blur-[3px] sm:p-6">
          <div
            style={zoomStyle}
            className="flex h-[min(88vh,660px)] w-[min(94vw,1040px)] flex-col overflow-hidden rounded-2xl border-2 border-saffron/60 bg-indigo shadow-[0_0_90px_-10px_rgba(255,107,53,0.55)]"
          >
            <div className="flex shrink-0 items-center justify-between gap-3 bg-gradient-to-r from-plum via-indigo to-plum px-3 py-2.5 sm:px-4">
              <p className="truncate font-display text-sm uppercase tracking-wide text-saffron sm:text-lg">
                Oneiros 2024 · Aftermovie
              </p>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={togglePlayerMute}
                  aria-label={playerMuted ? 'Unmute aftermovie' : 'Mute aftermovie'}
                  className="rounded-full border border-saffron/50 px-3 py-1.5 font-accent text-[10px] font-bold uppercase tracking-[0.16em] text-saffron transition hover:bg-saffron hover:text-indigo"
                >
                  {playerMuted ? '🔇 Sound off' : '🔊 Sound on'}
                </button>
                <button
                  type="button"
                  onClick={closeAftermovie}
                  aria-label="Close aftermovie"
                  className="grid h-9 w-9 place-items-center rounded-full border border-cream/40 bg-indigo/80 font-accent text-sm text-cream transition hover:border-rani hover:text-rani"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="relative min-h-0 w-full flex-1 bg-black">
              <video
                ref={playerVideo}
                src={AFTERMOVIE_SRC}
                controls
                playsInline
                autoPlay
                preload="auto"
                muted={playerMuted}
                onVolumeChange={(e) => setPlayerMuted(e.currentTarget.muted || e.currentTarget.volume === 0)}
                onError={() => setPlayerError(true)}
                className="absolute inset-0 h-full w-full bg-black object-contain"
              />
              {needsSound && !playerError && (
                <button
                  type="button"
                  onClick={enableSound}
                  className="absolute left-1/2 top-4 -translate-x-1/2 rounded-full border border-saffron bg-indigo/90 px-5 py-2 font-accent text-[11px] font-bold uppercase tracking-[0.18em] text-saffron shadow-lg transition hover:bg-saffron hover:text-indigo"
                >
                  🔊 Tap for sound
                </button>
              )}
              {playerError && (
                <div className="absolute inset-0 grid place-items-center px-6 text-center">
                  <p className="max-w-sm text-sm leading-relaxed text-cream/80">
                    The aftermovie file could not be loaded. Put your video at
                    <span className="mx-1 rounded bg-cream/10 px-2 py-0.5 font-accent text-saffron">apps/web/public/aftermovie.mp4</span>
                    (H.264 + AAC) and reload.
                  </p>
                </div>
              )}
            </div>

            <div className="flex shrink-0 items-center justify-between gap-3 bg-indigo px-3 py-2 sm:px-4">
              <p className="truncate font-accent text-[10px] uppercase tracking-[0.24em] text-cream/60">
                यादें · Memories of the desert
              </p>
              <button
                type="button"
                onClick={closeAftermovie}
                className="shrink-0 rounded-full border border-saffron/50 px-4 py-1.5 font-accent text-[10px] font-bold uppercase tracking-[0.18em] text-saffron transition hover:bg-saffron hover:text-indigo"
              >
                Back to the gully · Esc
              </button>
            </div>
          </div>
        </div>
      )}

      {openShop && <GullyPanel shop={openShop} onClose={() => setOpenShop(null)} onLeave={finish} />}

      <button type="button" onClick={finish}
        className="absolute right-4 top-4 z-20 rounded-full border border-saffron/60 bg-indigo/70 px-5 py-2.5 font-accent text-[11px] font-bold uppercase tracking-[0.22em] text-saffron backdrop-blur transition hover:bg-saffron hover:text-indigo">
        Exit Gully →
      </button>

      <div className="pointer-events-none absolute inset-0 z-20 grain-overlay" aria-hidden="true" />
    </div>
  );
}