'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { Instance, Instances, Sparkles } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

const PINK = '#d4726a';
const PINK_DARK = '#a8544d';
const PINK_LIGHT = '#e8918a';
const MARIGOLD = '#ff6b35';
const GOLD = '#e9c46a';
const RANI = '#e63946';
const TEAL = '#2a9d8f';
const NIGHT = '#0d0a14';
const SHOP_COLORS = [TEAL, RANI, '#6d3f5f', TEAL, '#8f391b', GOLD];

const SEGMENTS = 14;
const SPAN = 5.5;
const DEPTH = SEGMENTS * SPAN;
const STREET_HALF = 4.6;
const GATE_Z = 2.5;
const START_Z = 12;
const HANDOVER_Z = -3;
const ROAM_MIN_Z = -DEPTH + 7;
const ROAM_MAX_Z = 1;
const WALL_Z = -DEPTH + 2;

export const POSTER_SRC = '/oneiros-genz-poster.png';
export const MUJ_POSTER_SRC = '/MUJ_typography.png';

export type ShopId = 'posters' | 'sponsors' | 'merch' | 'memories' | 'aftermovie';
export const SHOPS: { id: ShopId; label: string; pos: [number, number, number]; link?: string }[] = [
  { id: 'posters', label: 'Events', pos: [3.4, 0, -14], link: '/events' },
  { id: 'sponsors', label: 'Sponsors', pos: [-3.4, 0, -34], link: '/' },
  { id: 'merch', label: 'Campus Map', pos: [3.4, 0, -54], link: '/map' },
  { id: 'memories', label: 'Live Now', pos: [-3.4, 0, -68], link: '/events' },
  { id: 'aftermovie', label: 'Aftermovie', pos: [0, 0, -DEPTH + 9] },
];

export type TouchInput = { fwd: number; strafe: number; turn: number };

const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const tmpNdc = new THREE.Vector3();
const tmpMove = new THREE.Vector3();
const tmpFwd = new THREE.Vector3();
const tmpRight = new THREE.Vector3();
const tmpCam = new THREE.Vector3();

/* ── Fallback: portrait Oneiros poster ── */
function makeFallbackPoster(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 640;
  const g = c.getContext('2d')!;
  g.fillStyle = '#2a1a4a'; g.fillRect(0, 0, 512, 640);
  g.fillStyle = '#3b2a6b';
  for (let i = 0; i < 24; i += 2) {
    const a0 = (i / 24) * Math.PI * 2; const a1 = ((i + 1) / 24) * Math.PI * 2;
    g.beginPath(); g.moveTo(256, 250);
    g.lineTo(256 + Math.cos(a0) * 620, 250 + Math.sin(a0) * 620);
    g.lineTo(256 + Math.cos(a1) * 620, 250 + Math.sin(a1) * 620);
    g.closePath(); g.fill();
  }
  g.fillStyle = '#ff6b35';
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    g.beginPath();
    g.moveTo(256 + Math.cos(a) * 150, 240 + Math.sin(a) * 150);
    g.lineTo(256 + Math.cos(a + 0.12) * 185, 240 + Math.sin(a + 0.12) * 185);
    g.lineTo(256 + Math.cos(a + 0.24) * 150, 240 + Math.sin(a + 0.24) * 150);
    g.closePath(); g.fill();
  }
  g.fillStyle = '#f5c542'; g.beginPath(); g.arc(256, 240, 148, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#2a9d8f'; g.lineWidth = 26;
  g.beginPath(); g.arc(256, 232, 150, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
  g.fillStyle = '#2a9d8f';
  g.fillRect(96, 210, 44, 92); g.fillRect(372, 210, 44, 92);
  g.fillStyle = '#ff2e88';
  g.fillRect(160, 200, 84, 56); g.fillRect(268, 200, 84, 56);
  g.fillStyle = '#2a1a4a';
  g.fillRect(172, 212, 60, 32); g.fillRect(280, 212, 60, 32);
  g.strokeStyle = '#3b2a6b'; g.lineWidth = 16;
  g.beginPath(); g.moveTo(196, 300); g.quadraticCurveTo(256, 340, 316, 300); g.stroke();
  g.fillStyle = '#f0e7d6'; g.font = '900 84px sans-serif'; g.textAlign = 'center';
  g.fillText('ONEIROS', 256, 452);
  g.fillStyle = '#ff2e88'; g.font = '700 26px sans-serif';
  g.fillText('पधारो म्हारे देस', 150, 90);
  g.fillStyle = '#c6f432'; g.font = '700 22px sans-serif';
  g.fillText('NO CAP, FULL CULTURE', 372, 100);
  g.fillStyle = '#f0e7d6'; g.fillRect(40, 520, 432, 92);
  g.fillStyle = '#ff2e88'; g.font = '700 26px sans-serif';
  g.fillText('THE ANNUAL CULTURAL FEST', 256, 556);
  g.fillStyle = '#2a1a4a'; g.font = '900 34px sans-serif';
  g.fillText('19 – 21 FEBRUARY 2027', 256, 596);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/* ── Fallback: landscape MUJ typography poster ── */
function makeFallbackMuj(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 712;
  const g = c.getContext('2d')!;
  g.fillStyle = '#2a1245'; g.fillRect(0, 0, 1024, 712);
  g.strokeStyle = '#e9c46a'; g.lineWidth = 10; g.strokeRect(14, 14, 996, 684);
  g.strokeStyle = '#ff2e88'; g.lineWidth = 4; g.strokeRect(38, 38, 948, 636);
  const star = (cx: number, cy: number, r: number) => {
    g.fillStyle = '#e9c46a';
    g.beginPath();
    g.moveTo(cx, cy - r);
    g.quadraticCurveTo(cx + r * 0.18, cy - r * 0.18, cx + r, cy);
    g.quadraticCurveTo(cx + r * 0.18, cy + r * 0.18, cx, cy + r);
    g.quadraticCurveTo(cx - r * 0.18, cy + r * 0.18, cx - r, cy);
    g.quadraticCurveTo(cx - r * 0.18, cy - r * 0.18, cx, cy - r);
    g.fill();
  };
  star(90, 90, 34); star(940, 350, 30); star(80, 480, 26); star(950, 640, 30);
  g.textAlign = 'center';
  const goldGrad = g.createLinearGradient(0, 90, 0, 330);
  goldGrad.addColorStop(0, '#f7edc9'); goldGrad.addColorStop(1, '#d99a2b');
  g.font = '900 168px sans-serif';
  g.fillStyle = '#ff2e88'; g.fillText('MANIPAL', 520, 300);
  g.fillStyle = goldGrad; g.fillText('MANIPAL', 512, 292);
  g.font = '700 96px Georgia, serif';
  g.fillStyle = '#6d3f9f'; g.fillText('UNIVERSITY', 520, 432);
  g.fillStyle = '#f7f2e6'; g.fillText('UNIVERSITY', 512, 424);
  const pinkGrad = g.createLinearGradient(0, 480, 0, 660);
  pinkGrad.addColorStop(0, '#ff8fc0'); pinkGrad.addColorStop(1, '#ff2e7e');
  g.font = '900 168px sans-serif';
  g.fillStyle = '#e9c46a'; g.fillText('JAIPUR', 520, 640);
  g.fillStyle = pinkGrad; g.fillText('JAIPUR', 512, 632);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function useLoadedTexture(src: string, makeFallback: () => THREE.CanvasTexture) {
  const [tex, setTex] = useState<THREE.Texture>(() => makeFallback());
  useEffect(() => {
    let alive = true;
    new THREE.TextureLoader().load(
      src,
      (t) => {
        if (!alive) return;
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        setTex(t);
      },
      undefined,
      () => { /* keep fallback */ },
    );
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);
  return tex;
}

/* ── Cloth banner: pinned at a rod, per-vertex ripple, never rigid ── */
function ClothBanner({
  position, width, height, texture, phase = 0,
}: {
  position: [number, number, number];
  width: number;
  height: number;
  texture: THREE.Texture;
  phase?: number;
}) {
  const geo = useMemo(() => new THREE.PlaneGeometry(width, height, 14, 18), [width, height]);
  const base = useMemo(() => Float32Array.from(geo.attributes.position.array as Float32Array), [geo]);

  useEffect(() => () => geo.dispose(), [geo]);

  useFrame((s) => {
    const t = s.clock.elapsedTime;
    const attr = geo.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    for (let i = 0; i < arr.length; i += 3) {
      const x = base[i];
      const y = base[i + 1];
      const pin = 1 - (y + height / 2) / height; // 0 at rod → 1 at free hem
      const ripple =
        Math.sin(x * 2.1 + t * 2.2 + phase) * 0.1 +
        Math.sin(y * 1.7 - t * 1.6 + phase * 1.7) * 0.06 +
        Math.sin((x + y) * 3.3 + t * 3.1 + phase) * 0.035;
      arr[i] = x + Math.sin(t * 1.4 + phase + y * 0.8) * 0.035 * pin;
      arr[i + 1] = y;
      arr[i + 2] = ripple * pin * pin;
    }
    attr.needsUpdate = true;
    geo.computeVertexNormals();
  });

  return (
    <group position={position}>
      <mesh position={[0, height / 2 + 0.07, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.05, 0.05, width + 0.34, 8]} />
        <meshStandardMaterial color={GOLD} metalness={0.45} roughness={0.35} />
      </mesh>
      {[-width / 2 + 0.16, width / 2 - 0.16].map((x) => (
        <mesh key={x} position={[x, height / 2 + 0.55, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.95, 6]} />
          <meshStandardMaterial color={GOLD} />
        </mesh>
      ))}
      <mesh geometry={geo}>
        <meshStandardMaterial map={texture} side={THREE.DoubleSide} roughness={0.85} metalness={0} />
      </mesh>
    </group>
  );
}

/* ── Entry gate: two cloth posters + smaller landscape MUJ poster in the middle ── */
function EntryGate() {
  const portrait = useLoadedTexture(POSTER_SRC, makeFallbackPoster);
  const muj = useLoadedTexture(MUJ_POSTER_SRC, makeFallbackMuj);
  const mid = useRef<THREE.Group>(null);
  useFrame((s) => {
    if (mid.current) mid.current.rotation.z = Math.sin(s.clock.elapsedTime * 1.1) * 0.02;
  });
  return (
    <group position={[0, 0, GATE_Z]}>
      <mesh position={[-7.5, 4.5, 0]}>
        <boxGeometry args={[8, 9, 1.2]} />
        <meshStandardMaterial color={PINK} roughness={0.9} />
      </mesh>
      <mesh position={[7.5, 4.5, 0]}>
        <boxGeometry args={[8, 9, 1.2]} />
        <meshStandardMaterial color={PINK} roughness={0.9} />
      </mesh>
      <mesh position={[0, 7.8, 0]}>
        <boxGeometry args={[7, 2.4, 1.2]} />
        <meshStandardMaterial color={PINK} roughness={0.9} />
      </mesh>
      {Array.from({ length: 13 }).map((_, i) => {
        const a = Math.PI * (i / 12);
        return (
          <mesh key={i} position={[Math.cos(a) * 3.5, 4.6 + Math.sin(a) * 2.8, 0.65]}>
            <sphereGeometry args={[0.38, 10, 8]} />
            <meshStandardMaterial color={PINK_LIGHT} roughness={0.8} />
          </mesh>
        );
      })}

      {/* the two side posters now behave like hanging cloth */}
      <ClothBanner position={[-7.5, 4.7, 0.72]} width={3.2} height={4} texture={portrait} phase={0} />
      <ClothBanner position={[7.5, 4.7, 0.72]} width={3.2} height={4} texture={portrait} phase={2.4} />

      {/* middle: the MUJ typography poster, smaller, hung above the arch */}
      <group ref={mid} position={[0, 8.95, 0.78]}>
        <mesh position={[0, 1.05, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.04, 0.04, 2.7, 8]} />
          <meshStandardMaterial color={GOLD} metalness={0.45} roughness={0.35} />
        </mesh>
        {[-0.95, 0.95].map((x) => (
          <mesh key={x} position={[x, 0.85, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.45, 6]} />
            <meshStandardMaterial color={GOLD} />
          </mesh>
        ))}
        <mesh>
          <planeGeometry args={[2.2, 1.53]} />
          <meshBasicMaterial map={muj} toneMapped={false} />
        </mesh>
      </group>

      {[-7.5, 7.5].map((x) => (
        <group key={x} position={[x, 0, -0.65]}>
          <mesh position={[0, 3.2, 0]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[3, 4.2]} />
            <meshStandardMaterial color={RANI} roughness={0.9} />
          </mesh>
        </group>
      ))}
      {Array.from({ length: 12 }).map((_, i) => (
        <mesh key={i} position={[-3.3 + i * 0.6, 6.7, 0.7]}>
          <sphereGeometry args={[0.07, 6, 5]} />
          <meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={2} toneMapped={false} />
        </mesh>
      ))}
      {[-3.5, 0, 3.5].map((x) => (
        <group key={x} position={[x, 9, 0]}>
          <mesh>
            <sphereGeometry args={[0.45, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={0.6} />
          </mesh>
          <mesh position={[0, 0.55, 0]}>
            <coneGeometry args={[0.11, 0.55, 6]} />
            <meshStandardMaterial color={GOLD} />
          </mesh>
        </group>
      ))}
      {[-3.8, 3.8].map((x) => (
        <pointLight key={x} position={[x, 4, 1.6]} intensity={6} distance={12} color={MARIGOLD} />
      ))}
    </group>
  );
}

/* ── Stylized-real Rajasthani girl ── */
function Avatar({
  posRef, yawRef, movingRef,
}: {
  posRef: React.MutableRefObject<THREE.Vector3>;
  yawRef: React.MutableRefObject<number>;
  movingRef: React.MutableRefObject<boolean>;
}) {
  const g = useRef<THREE.Group>(null);
  const legL = useRef<THREE.Group>(null);
  const legR = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const dup = useRef<THREE.Mesh>(null);
  const braid = useRef<THREE.Group>(null);

  const ghagra = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      pts.push(new THREE.Vector2(0.16 + t * t * 0.5, 1.25 - t * 1.05));
    }
    return new THREE.LatheGeometry(pts, 20);
  }, []);
  const dupattaGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.2, 1.72, 0.05),
      new THREE.Vector3(-0.15, 1.5, -0.15),
      new THREE.Vector3(-0.3, 1.0, -0.3),
      new THREE.Vector3(-0.22, 0.5, -0.45),
    ]);
    return new THREE.TubeGeometry(curve, 20, 0.09, 6, false);
  }, []);

  useFrame((s) => {
    if (!g.current) return;
    const t = s.clock.elapsedTime;
    g.current.position.copy(posRef.current);
    g.current.rotation.y = yawRef.current;
    const swing = movingRef.current ? Math.sin(t * 9) : Math.sin(t * 1.8) * 0.12;
    if (legL.current) legL.current.rotation.x = swing * 0.55;
    if (legR.current) legR.current.rotation.x = -swing * 0.55;
    if (armL.current) armL.current.rotation.x = -swing * 0.45;
    if (armR.current) armR.current.rotation.x = swing * 0.45;
    if (dup.current) dup.current.rotation.x = Math.sin(t * 2.4) * 0.06;
    if (braid.current) braid.current.rotation.x = Math.sin(t * (movingRef.current ? 9 : 2)) * 0.12;
    g.current.position.y = posRef.current.y + Math.abs(Math.sin(t * (movingRef.current ? 9 : 1.8))) * (movingRef.current ? 0.05 : 0.015);
    g.current.rotation.z = movingRef.current ? Math.sin(t * 9) * 0.02 : 0;
  });

  return (
    <group ref={g}>
      <mesh geometry={ghagra}>
        <meshStandardMaterial color={RANI} roughness={0.65} metalness={0.08} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.21, 0]}>
        <cylinderGeometry args={[0.66, 0.66, 0.07, 20]} />
        <meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={0.55} toneMapped={false} />
      </mesh>
      {Array.from({ length: 10 }).map((_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.55, 0.42, Math.sin(a) * 0.55]}>
            <sphereGeometry args={[0.028, 6, 4]} />
            <meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={0.9} toneMapped={false} />
          </mesh>
        );
      })}
      <mesh position={[0, 1.42, 0]}>
        <capsuleGeometry args={[0.17, 0.34, 6, 12]} />
        <meshStandardMaterial color={MARIGOLD} roughness={0.6} metalness={0.12} />
      </mesh>
      <mesh position={[0, 1.62, 0.06]}>
        <boxGeometry args={[0.26, 0.06, 0.05]} />
        <meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={0.7} toneMapped={false} />
      </mesh>
      <mesh ref={dup} geometry={dupattaGeo}>
        <meshStandardMaterial color={GOLD} roughness={0.5} metalness={0.15} transparent opacity={0.95} />
      </mesh>
      <group ref={armL} position={[-0.24, 1.6, 0]}>
        <mesh position={[0, -0.28, 0]}>
          <capsuleGeometry args={[0.05, 0.42, 4, 8]} />
          <meshStandardMaterial color="#c98d5e" roughness={0.8} />
        </mesh>
        {[0, 0.06, 0.12].map((y) => (
          <mesh key={y} position={[0, -0.46 + y, 0]}>
            <cylinderGeometry args={[0.062, 0.062, 0.035, 8]} />
            <meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={0.7} toneMapped={false} />
          </mesh>
        ))}
        <mesh position={[0, -0.55, 0]}>
          <sphereGeometry args={[0.05, 8, 6]} />
          <meshStandardMaterial color="#c98d5e" roughness={0.8} />
        </mesh>
      </group>
      <group ref={armR} position={[0.24, 1.6, 0]}>
        <mesh position={[0, -0.28, 0]}>
          <capsuleGeometry args={[0.05, 0.42, 4, 8]} />
          <meshStandardMaterial color="#c98d5e" roughness={0.8} />
        </mesh>
        {[0, 0.06, 0.12].map((y) => (
          <mesh key={y} position={[0, -0.46 + y, 0]}>
            <cylinderGeometry args={[0.062, 0.062, 0.035, 8]} />
            <meshStandardMaterial color={RANI} emissive={RANI} emissiveIntensity={0.5} toneMapped={false} />
          </mesh>
        ))}
        <mesh position={[0, -0.55, 0]}>
          <sphereGeometry args={[0.05, 8, 6]} />
          <meshStandardMaterial color="#c98d5e" roughness={0.8} />
        </mesh>
      </group>
      <mesh position={[0, 1.74, 0]}>
        <cylinderGeometry args={[0.07, 0.09, 0.12, 10]} />
        <meshStandardMaterial color="#c98d5e" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.7, 0.06]}>
        <torusGeometry args={[0.1, 0.016, 8, 18, Math.PI]} />
        <meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={0.9} toneMapped={false} />
      </mesh>
      <mesh position={[0, 1.93, 0]}>
        <sphereGeometry args={[0.19, 20, 16]} />
        <meshStandardMaterial color="#c98d5e" roughness={0.65} />
      </mesh>
      {[-0.065, 0.065].map((x) => (
        <mesh key={x} position={[x, 1.95, 0.17]}>
          <sphereGeometry args={[0.018, 6, 5]} />
          <meshStandardMaterial color="#241616" roughness={0.4} />
        </mesh>
      ))}
      <mesh position={[0, 2.0, 0.185]}>
        <sphereGeometry args={[0.02, 6, 5]} />
        <meshStandardMaterial color={RANI} emissive={RANI} emissiveIntensity={0.8} toneMapped={false} />
      </mesh>
      <mesh position={[0, 2.06, 0.17]}>
        <sphereGeometry args={[0.028, 8, 6]} />
        <meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={1.4} toneMapped={false} />
      </mesh>
      <mesh position={[0, 1.98, -0.05]}>
        <sphereGeometry args={[0.2, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
        <meshStandardMaterial color="#160c08" roughness={0.85} />
      </mesh>
      <group ref={braid} position={[0, 1.86, -0.16]}>
        {[0, -0.14, -0.28, -0.42].map((y, i) => (
          <mesh key={i} position={[0, y, -i * 0.02]}>
            <sphereGeometry args={[0.075 - i * 0.012, 8, 6]} />
            <meshStandardMaterial color="#160c08" roughness={0.85} />
          </mesh>
        ))}
        <mesh position={[0, -0.52, -0.08]}>
          <coneGeometry args={[0.045, 0.12, 6]} />
          <meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={0.8} toneMapped={false} />
        </mesh>
      </group>
      {[-0.19, 0.19].map((x) => (
        <group key={x} position={[x, 1.86, 0.02]}>
          <mesh position={[0, -0.06, 0]}>
            <coneGeometry args={[0.05, 0.1, 8]} />
            <meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={1.1} toneMapped={false} />
          </mesh>
          <mesh position={[0, -0.13, 0]}>
            <sphereGeometry args={[0.02, 6, 5]} />
            <meshStandardMaterial color={RANI} emissive={RANI} emissiveIntensity={0.8} toneMapped={false} />
          </mesh>
        </group>
      ))}
      <group ref={legL} position={[-0.12, 0.5, 0]}>
        <mesh position={[0, -0.24, 0]}>
          <cylinderGeometry args={[0.055, 0.045, 0.46, 8]} />
          <meshStandardMaterial color="#c98d5e" roughness={0.8} />
        </mesh>
        <mesh position={[0, -0.45, 0]}>
          <torusGeometry args={[0.06, 0.012, 6, 14]} />
          <meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={1.1} toneMapped={false} />
        </mesh>
        <mesh position={[0, -0.48, 0.04]}>
          <boxGeometry args={[0.08, 0.035, 0.14]} />
          <meshStandardMaterial color={RANI} roughness={0.6} />
        </mesh>
      </group>
      <group ref={legR} position={[0.12, 0.5, 0]}>
        <mesh position={[0, -0.24, 0]}>
          <cylinderGeometry args={[0.055, 0.045, 0.46, 8]} />
          <meshStandardMaterial color="#c98d5e" roughness={0.8} />
        </mesh>
        <mesh position={[0, -0.45, 0]}>
          <torusGeometry args={[0.06, 0.012, 6, 14]} />
          <meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={1.1} toneMapped={false} />
        </mesh>
        <mesh position={[0, -0.48, 0.04]}>
          <boxGeometry args={[0.08, 0.035, 0.14]} />
          <meshStandardMaterial color={RANI} roughness={0.6} />
        </mesh>
      </group>
    </group>
  );
}

function Person({ position, phase, body, head }: { position: [number, number, number]; phase: number; body: string; head: string }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((s) => {
    if (!ref.current) return;
    ref.current.rotation.y = Math.sin(s.clock.elapsedTime * 0.5 + phase) * 0.4;
    ref.current.position.y = position[1] + Math.abs(Math.sin(s.clock.elapsedTime * 1.6 + phase)) * 0.03;
  });
  return (
    <group ref={ref} position={position}>
      <mesh position={[0, 0.72, 0]}>
        <capsuleGeometry args={[0.24, 0.8, 6, 12]} />
        <meshStandardMaterial color={body} roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.42, 0]}>
        <sphereGeometry args={[0.17, 12, 10]} />
        <meshStandardMaterial color="#c98d5e" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.56, 0]}>
        <coneGeometry args={[0.19, 0.24, 10]} />
        <meshStandardMaterial color={head} roughness={0.7} />
      </mesh>
    </group>
  );
}

function AutoBody({ color = TEAL }: { color?: string }) {
  return (
    <group>
      <mesh position={[0, 0.75, 0]}>
        <boxGeometry args={[1.3, 1.1, 2.1]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.5, 0]}>
        <boxGeometry args={[1.35, 0.5, 2.15]} />
        <meshStandardMaterial color={GOLD} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.95, 1.06]}>
        <planeGeometry args={[0.9, 0.45]} />
        <meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={1.4} toneMapped={false} />
      </mesh>
      {[[-0.6, 0.7], [0.6, 0.7], [-0.6, -0.7], [0.6, -0.7]].map(([wx, wz], i) => (
        <mesh key={i} position={[wx, 0.28, wz]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.26, 0.26, 0.16, 10]} />
          <meshStandardMaterial color="#111" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function DrivingAuto() {
  const ref = useRef<THREE.Group>(null);
  useFrame((s) => {
    if (!ref.current) return;
    const span = DEPTH + 30;
    ref.current.position.set(-2.4, 0, -DEPTH + 10 + ((s.clock.elapsedTime * 3.2) % span));
  });
  return (
    <group ref={ref}>
      <AutoBody color={MARIGOLD} />
    </group>
  );
}

function Bunting({ z }: { z: number }) {
  const cols = [MARIGOLD, RANI, TEAL, GOLD];
  return (
    <group position={[0, 5.4, z]}>
      {Array.from({ length: 11 }).map((_, i) => {
        const t = i / 10;
        return (
          <mesh key={i} position={[(t - 0.5) * 9, -Math.sin(t * Math.PI) * 0.7, 0]} rotation={[0, 0, Math.PI]}>
            <coneGeometry args={[0.16, 0.34, 4]} />
            <meshStandardMaterial color={cols[i % 4]} emissive={cols[i % 4]} emissiveIntensity={0.35} side={THREE.DoubleSide} />
          </mesh>
        );
      })}
    </group>
  );
}

function Rangoli({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh>
        <ringGeometry args={[0.95, 1.15, 24]} />
        <meshBasicMaterial color={PINK_LIGHT} transparent opacity={0.75} />
      </mesh>
      <mesh>
        <ringGeometry args={[0.45, 0.6, 24]} />
        <meshBasicMaterial color={GOLD} transparent opacity={0.85} />
      </mesh>
      <mesh>
        <circleGeometry args={[0.18, 16]} />
        <meshBasicMaterial color={RANI} />
      </mesh>
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.78, Math.sin(a) * 0.78, 0]}>
            <circleGeometry args={[0.09, 10]} />
            <meshBasicMaterial color={i % 2 ? GOLD : TEAL} />
          </mesh>
        );
      })}
    </group>
  );
}

function Building({ side, i }: { side: 1 | -1; i: number }) {
  const z = -i * SPAN - SPAN / 2;
  const h = 6.5 + rnd(i * 7 + side) * 4.5;
  const x = side * (STREET_HALF + 1.6);
  const shopColor = SHOP_COLORS[i % SHOP_COLORS.length];
  return (
    <group>
      <mesh position={[x, h / 2, z]}>
        <boxGeometry args={[3.2, h, SPAN - 0.4]} />
        <meshStandardMaterial color={side === 1 ? PINK : PINK_LIGHT} roughness={0.9} />
      </mesh>
      <mesh position={[x, h + 0.18, z]}>
        <boxGeometry args={[3.4, 0.36, SPAN - 0.2]} />
        <meshStandardMaterial color={PINK_DARK} roughness={0.85} />
      </mesh>
      {rnd(i * 3 + side * 5) > 0.55 && (
        <mesh position={[x, h + 0.55, z]}>
          <sphereGeometry args={[0.55, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={0.8} toneMapped={false} />
        </mesh>
      )}
      <mesh position={[side * (STREET_HALF - 0.35), 1.1, z]}>
        <boxGeometry args={[1.1, 2.2, SPAN * 0.7]} />
        <meshStandardMaterial color="#241a30" roughness={0.9} />
      </mesh>
      <mesh position={[side * (STREET_HALF - 0.95), 1.05, z]} rotation={[0, side === 1 ? -Math.PI / 2 : Math.PI / 2, 0]}>
        <planeGeometry args={[SPAN * 0.62, 1.7]} />
        <meshStandardMaterial color={shopColor} emissive={shopColor} emissiveIntensity={0.9} toneMapped={false} />
      </mesh>
      <mesh position={[side * (STREET_HALF - 0.75), 2.45, z]} rotation={[0, 0, side * 0.5]}>
        <boxGeometry args={[1.5, 0.1, SPAN * 0.75]} />
        <meshStandardMaterial color={shopColor} roughness={0.8} />
      </mesh>
      {rnd(i * 13 + side) > 0.35 && (
        <mesh position={[side * (STREET_HALF - 0.95), 3.1, z]} rotation={[0, side === 1 ? -Math.PI / 2 : Math.PI / 2, 0]}>
          <planeGeometry args={[SPAN * 0.5, 0.55]} />
          <meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={1.6} toneMapped={false} />
        </mesh>
      )}
      {rnd(i * 17 + side) > 0.5 && (
        <group position={[side * (STREET_HALF - 1.1), 0, z + 1.6]}>
          <mesh position={[0, 0.3, 0]}>
            <boxGeometry args={[0.5, 0.6, 0.5]} />
            <meshStandardMaterial color="#8a5a2b" roughness={0.9} />
          </mesh>
          <mesh position={[0.15, 0.85, -0.1]}>
            <boxGeometry args={[0.4, 0.5, 0.4]} />
            <meshStandardMaterial color="#6d4520" roughness={0.9} />
          </mesh>
        </group>
      )}
    </group>
  );
}

function Windows() {
  const items = useMemo(() => {
    const out: { pos: [number, number, number]; lit: boolean }[] = [];
    for (const side of [1, -1] as const) {
      for (let i = 0; i < SEGMENTS; i++) {
        const z = -i * SPAN - SPAN / 2;
        const h = 6.5 + rnd(i * 7 + side) * 4.5;
        const x = side * (STREET_HALF + 1.6) - side * 1.62;
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 3; c++) {
            const wy = 3.4 + r * 1.5;
            if (wy > h - 0.6) continue;
            out.push({ pos: [x, wy, z - 1.5 + c * 1.5], lit: rnd(i * 31 + r * 7 + c + side * 11) > 0.55 });
          }
        }
      }
    }
    return out;
  }, []);
  return (
    <Instances limit={items.length}>
      <boxGeometry args={[0.08, 0.9, 0.7]} />
      <meshStandardMaterial toneMapped={false} />
      {items.map((w, i) => <Instance key={i} position={w.pos} color={w.lit ? GOLD : '#141020'} />)}
    </Instances>
  );
}

function StringLights() {
  const bulbs = useMemo(() => {
    const out: [number, number, number][] = [];
    for (let i = 1; i < SEGMENTS; i += 2) {
      const z = -i * SPAN;
      for (let b = 0; b <= 12; b++) {
        const t = b / 12;
        out.push([(t - 0.5) * STREET_HALF * 2, 4.6 + Math.sin(t * Math.PI) * 0.7, z]);
      }
    }
    return out;
  }, []);
  return (
    <Instances limit={bulbs.length}>
      <sphereGeometry args={[0.07, 6, 5]} />
      <meshStandardMaterial color={MARIGOLD} emissive={MARIGOLD} emissiveIntensity={2.2} toneMapped={false} />
      {bulbs.map((p, i) => <Instance key={i} position={p} />)}
    </Instances>
  );
}

function Petals({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (rnd(i * 3) - 0.5) * STREET_HALF * 2;
      arr[i * 3 + 1] = rnd(i * 7) * 9 + 1;
      arr[i * 3 + 2] = -rnd(i * 11) * DEPTH;
    }
    return arr;
  }, [count]);
  useFrame((_, delta) => {
    if (!ref.current) return;
    const pos = ref.current.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < count; i++) {
      pos[i * 3 + 1] -= delta * 0.8;
      pos[i * 3] += Math.sin(pos[i * 3 + 1] * 2 + i) * delta * 0.3;
      if (pos[i * 3 + 1] < 0) pos[i * 3 + 1] = 10;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.12} color={MARIGOLD} transparent opacity={0.8} sizeAttenuation />
    </points>
  );
}

function ShopBeacons() {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  useFrame((s) => {
    refs.current.forEach((m, i) => {
      if (m) m.position.y = 3.4 + Math.sin(s.clock.elapsedTime * 2 + i) * 0.15;
    });
  });
  return (
    <>
      {SHOPS.map((shop, i) => (
        <group key={shop.id} position={shop.pos}>
          <mesh ref={(el) => { refs.current[i] = el; }} position={[0, 3.4, 0]}>
            <sphereGeometry args={[0.22, 10, 8]} />
            <meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={2.5} toneMapped={false} />
          </mesh>
          <mesh position={[0, 2.2, 0]}>
            <coneGeometry args={[0.3, 0.5, 4]} />
            <meshStandardMaterial color={RANI} emissive={RANI} emissiveIntensity={0.6} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </>
  );
}

function AftermovieWall({ videoEl }: { videoEl: HTMLVideoElement | null }) {
  const poster = useLoadedTexture(POSTER_SRC, makeFallbackPoster);
  const tex = useMemo(() => {
    if (!videoEl) return null;
    const t = new THREE.VideoTexture(videoEl);
    t.colorSpace = THREE.SRGBColorSpace;
    t.minFilter = THREE.LinearFilter;
    t.magFilter = THREE.LinearFilter;
    return t;
  }, [videoEl]);
  return (
    <group position={[0, 0, WALL_Z]}>
      <mesh position={[0, 4, 0]}>
        <boxGeometry args={[9, 8, 0.6]} />
        <meshStandardMaterial color={PINK_DARK} roughness={0.9} />
      </mesh>
      {[-3.6, -2.4, -1.2, 0, 1.2, 2.4, 3.6].map((x) => (
        <mesh key={x} position={[x, 8.2, 0]}>
          <boxGeometry args={[0.6, 0.5, 0.6]} />
          <meshStandardMaterial color={PINK} roughness={0.85} />
        </mesh>
      ))}
      <mesh position={[0, 4.2, 0.32]}>
        <boxGeometry args={[6.4, 4.0, 0.1]} />
        <meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={0.9} toneMapped={false} />
      </mesh>
      <mesh position={[0, 4.2, 0.4]}>
        <planeGeometry args={[6, 3.375]} />
        {tex ? <meshBasicMaterial map={tex} toneMapped={false} /> : <meshBasicMaterial color="#111" />}
      </mesh>
      {[-4.1, 4.1].map((x) => (
        <group key={x} position={[x, 4.4, 0.45]} rotation={[0, 0, x > 0 ? -0.06 : 0.06]}>
          <mesh>
            <planeGeometry args={[1.7, 2.1]} />
            <meshBasicMaterial color="#f0e7d6" />
          </mesh>
          <mesh position={[0, 0.18, 0.01]}>
            <planeGeometry args={[1.4, 1.5]} />
            <meshBasicMaterial map={poster} toneMapped={false} />
          </mesh>
        </group>
      ))}
      {Array.from({ length: 9 }).map((_, i) => (
        <mesh key={i} position={[-2.4 + i * 0.6, 6.3, 0.45]}>
          <sphereGeometry args={[0.07, 6, 5]} />
          <meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={2} toneMapped={false} />
        </mesh>
      ))}
      <mesh position={[0, 2.1, 0.45]}>
        <planeGeometry args={[3.2, 0.5]} />
        <meshStandardMaterial color={RANI} emissive={RANI} emissiveIntensity={0.7} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Cow({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation={[0, Math.PI / 2, 0]}>
      <mesh position={[0, 0.7, 0]}>
        <boxGeometry args={[1.1, 0.7, 0.55]} />
        <meshStandardMaterial color="#f5f0e6" roughness={0.9} />
      </mesh>
      <mesh position={[0.65, 1.0, 0]}>
        <boxGeometry args={[0.35, 0.4, 0.35]} />
        <meshStandardMaterial color="#f5f0e6" roughness={0.9} />
      </mesh>
      {[[-0.4, 0.2], [0.4, 0.2], [-0.4, -0.2], [0.4, -0.2]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.18, z]}>
          <cylinderGeometry args={[0.06, 0.06, 0.36, 6]} />
          <meshStandardMaterial color="#e8dcc8" />
        </mesh>
      ))}
    </group>
  );
}

export function IntroScene({
  mode, paused, lite, enterNow, touchInput,
  onProgress, onGateDone, onNearShop, onOpenShop, onOpenAftermovie, videoEl, wallScreenRef,
}: {
  mode: 'gate' | 'roam';
  paused: boolean;
  lite: boolean;
  enterNow: boolean;
  touchInput: React.MutableRefObject<TouchInput>;
  onProgress: (p: number) => void;
  onGateDone: () => void;
  onNearShop: (id: ShopId | null) => void;
  onOpenShop: (id: ShopId) => void;
  onOpenAftermovie: () => void;
  videoEl: HTMLVideoElement | null;
  wallScreenRef: React.MutableRefObject<{ x: number; y: number } | null>;
}) {
  const { camera, gl } = useThree();
  const targetZ = useRef(START_Z);
  const currentZ = useRef(START_Z);
  const gateDone = useRef(false);
  const started = useRef(false);

  const pos = useRef(new THREE.Vector3(0, 0, HANDOVER_Z));
  const yaw = useRef(Math.PI);
  const keys = useRef<Record<string, boolean>>({});
  const moving = useRef(false);
  const nearRef = useRef<ShopId | null>(null);

  const openNear = () => {
    if (paused) return;
    const id = nearRef.current;
    if (!id) return;
    if (id === 'aftermovie') onOpenAftermovie();
    else onOpenShop(id);
  };
  const openNearRef = useRef(openNear);
  openNearRef.current = openNear;

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    window.dispatchEvent(new Event('oneiros:hype'));
    window.dispatchEvent(new Event('oneiros:intro-start'));
  }, []);

  useEffect(() => {
    const GAME_KEYS = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'q', 'e', ' '];
    const down = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      keys.current[key] = true;
      if (GAME_KEYS.includes(key)) e.preventDefault();
      if (key === 'f') openNearRef.current();
    };
    const up = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = false; };
    const blur = () => { keys.current = {}; };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
    };
  }, []);

  useEffect(() => {
    if (mode !== 'gate') return;
    const push = (delta: number) => {
      targetZ.current = THREE.MathUtils.clamp(targetZ.current - delta, HANDOVER_Z, START_Z);
    };
    const onWheel = (e: WheelEvent) => { e.preventDefault(); push(e.deltaY * 0.014); };
    let lastY = 0;
    const onTouchStart = (e: TouchEvent) => { lastY = e.touches[0].clientY; };
    const onTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      const y = e.touches[0].clientY;
      push((lastY - y) * 0.05);
      lastY = y;
    };
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, [mode]);

  useEffect(() => {
    if (mode !== 'roam') return;
    const el = gl.domElement;
    let dragging = false;
    let lastX = 0;
    const down = (e: PointerEvent) => { dragging = true; lastX = e.clientX; el.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => {
      if (!dragging || paused) return;
      yaw.current -= (e.clientX - lastX) * 0.006;
      lastX = e.clientX;
    };
    const up = (e: PointerEvent) => { dragging = false; try { el.releasePointerCapture(e.pointerId); } catch { /* */ } };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    return () => {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
    };
  }, [mode, paused, gl]);

  useFrame((s, delta) => {
    const k = keys.current;
    const ti = touchInput.current;

    if (mode === 'gate') {
      const gateFwd = (k['w'] || k['arrowup'] ? 1 : 0) - (k['s'] || k['arrowdown'] ? 1 : 0) + ti.fwd;
      if (gateFwd !== 0) {
        targetZ.current = THREE.MathUtils.clamp(targetZ.current - gateFwd * 6 * delta, HANDOVER_Z, START_Z);
      }
      if (enterNow) targetZ.current = HANDOVER_Z;
      const lerp = 1 - Math.pow(0.0005, delta);
      currentZ.current += (targetZ.current - currentZ.current) * lerp;
      const p = (START_Z - currentZ.current) / (START_Z - HANDOVER_Z);
      const clamped = Math.max(0, Math.min(1, p));
      camera.position.set(Math.sin(clamped * Math.PI * 2) * 0.4, 4.2 + Math.sin(s.clock.elapsedTime * 4) * 0.05, currentZ.current);
      camera.lookAt(0, 5.4 - clamped * 2.2, currentZ.current - 16);
      onProgress(clamped);
      if (clamped >= 0.995 && !gateDone.current) {
        gateDone.current = true;
        pos.current.set(0, 0, HANDOVER_Z);
        yaw.current = Math.PI;
        onGateDone();
      }
      return;
    }

    if (paused) return;
    const dt = Math.min(delta, 0.05);
    const fwdAmt = (k['w'] || k['arrowup'] ? 1 : 0) - (k['s'] || k['arrowdown'] ? 1 : 0) + ti.fwd;
    const strafeAmt = (k['d'] || k['arrowright'] ? 1 : 0) - (k['a'] || k['arrowleft'] ? 1 : 0) + ti.strafe;
    const turnAmt = (k['q'] ? 1 : 0) - (k['e'] ? 1 : 0) + ti.turn;

    tmpFwd.set(Math.sin(yaw.current), 0, Math.cos(yaw.current));
    tmpRight.set(-tmpFwd.z, 0, tmpFwd.x);
    tmpMove.set(0, 0, 0).addScaledVector(tmpFwd, fwdAmt).addScaledVector(tmpRight, strafeAmt);

    moving.current = tmpMove.lengthSq() > 0.001;
    if (moving.current) {
      tmpMove.normalize().multiplyScalar(5 * dt);
      pos.current.x = THREE.MathUtils.clamp(pos.current.x + tmpMove.x, -3.2, 3.2);
      pos.current.z = THREE.MathUtils.clamp(pos.current.z + tmpMove.z, ROAM_MIN_Z, ROAM_MAX_Z);
      if (fwdAmt > 0) yaw.current = Math.atan2(tmpMove.x, tmpMove.z);
    }
    if (turnAmt !== 0) yaw.current += turnAmt * dt * 2.2;

    tmpCam.set(
      pos.current.x - Math.sin(yaw.current) * 6.5,
      3.4,
      pos.current.z - Math.cos(yaw.current) * 6.5,
    );
    camera.position.lerp(tmpCam, 0.12);
    camera.lookAt(pos.current.x, 1.6, pos.current.z);

    tmpNdc.set(0, 4.2, WALL_Z).project(camera);
    wallScreenRef.current = {
      x: (tmpNdc.x * 0.5 + 0.5) * gl.domElement.clientWidth,
      y: (-tmpNdc.y * 0.5 + 0.5) * gl.domElement.clientHeight,
    };

    let near: ShopId | null = null;
    let best = 4.5;
    for (const shop of SHOPS) {
      const d = Math.hypot(pos.current.x - shop.pos[0], pos.current.z - shop.pos[2]);
      if (d < best) { best = d; near = shop.id; }
    }
    if (pos.current.z < -DEPTH + 13 && Math.abs(pos.current.x) < 3.4) near = 'aftermovie';
    if (near !== nearRef.current) {
      nearRef.current = near;
      onNearShop(near);
    }
  });

  return (
    <>
      <color attach="background" args={[NIGHT]} />
      <fogExp2 attach="fog" args={['#160d1e', 0.026]} />
      <ambientLight intensity={0.55} color="#f4c2a8" />
      <directionalLight position={[8, 16, 12]} intensity={0.5} color={GOLD} />

      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -30]}>
        <planeGeometry args={[STREET_HALF * 2 + 8, 140]} />
        <meshStandardMaterial color="#3d2828" roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -30]}>
        <planeGeometry args={[1.6, 110]} />
        <meshStandardMaterial color={PINK_DARK} roughness={0.9} />
      </mesh>

      <EntryGate />

      {Array.from({ length: SEGMENTS }).map((_, i) => <Building key={`b${i}`} side={1} i={i} />)}
      {Array.from({ length: SEGMENTS }).map((_, i) => <Building key={`c${i}`} side={-1} i={i} />)}

      <Windows />
      <StringLights />
      <ShopBeacons />
      <Petals count={lite ? 24 : 50} />

      {[2, 6, 10].map((i) => <Bunting key={`bu${i}`} z={-i * SPAN} />)}
      {[-8, -28, -48, -64].map((z) => <Rangoli key={`ra${z}`} position={[0, 0.03, z]} />)}

      <group position={[2.6, 0, -10]} rotation={[0, Math.PI, 0]}><AutoBody /></group>
      <group position={[-2.8, 0, -44]} rotation={[0, Math.PI, 0]}><AutoBody color={RANI} /></group>
      {!lite && <DrivingAuto />}

      <Person position={[2.2, 0, -20]} phase={0} body={TEAL} head={GOLD} />
      <Person position={[-2.4, 0, -38]} phase={2} body={MARIGOLD} head="#f5f0e6" />
      {!lite && <Person position={[1.8, 0, -58]} phase={4} body="#6d3f5f" head={RANI} />}

      <Cow position={[1.6, 0, -62]} />
      <Sparkles count={lite ? 60 : 140} scale={[10, 10, DEPTH]} position={[0, 5, -DEPTH / 2]} size={2} speed={0.2} color={GOLD} opacity={0.5} />

      {mode === 'roam' && <Avatar posRef={pos} yawRef={yaw} movingRef={moving} />}

      <AftermovieWall videoEl={videoEl} />

      <EffectComposer multisampling={0}>
        <Bloom intensity={0.9} luminanceThreshold={0.55} luminanceSmoothing={0.4} mipmapBlur />
      </EffectComposer>
    </>
  );
}