'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Sparkles, MeshReflectorMaterial } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, Noise, DepthOfField } from '@react-three/postprocessing';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { AudienceType } from '@oneiros/shared';
import { LAYER_OF, MAP_PINS, type MapPin } from '@/lib/map-data';

export type MapSettings = {
  palette: 'dusk' | 'midnight' | 'sunrise' | 'neon';
  sunAngle: number;
  lightPower: number;
  glow: number;
  fog: number;
  particles: number;
  scale: number;
  distance: number;
  pitch: number;
  orbitSpeed: number;
  wireframe: boolean;
  grid: boolean;
  quality: 'low' | 'medium' | 'high';
};

export const DEFAULT_SETTINGS: MapSettings = {
  palette: 'dusk', sunAngle: 45, lightPower: 1.7, glow: 0.9, fog: 0.45,
  particles: 180, scale: 1, distance: 40, pitch: 42, orbitSpeed: 0.35,
  wireframe: false, grid: false, quality: 'high',
};

const PALETTES = {
  dusk: { sky: '#1a1a2e', ground: '#241a30', key: '#ff6b35', rim: '#2a9d8f', fill: '#e63946', stone: '#e8d5ae', gold: '#e9c46a' },
  midnight: { sky: '#0d0d1c', ground: '#161629', key: '#7aa2ff', rim: '#2a9d8f', fill: '#6d3f5f', stone: '#cfc4b0', gold: '#e9c46a' },
  sunrise: { sky: '#2b1a2e', ground: '#3a2430', key: '#ffb066', rim: '#e786c0', fill: '#ff6b35', stone: '#f3e3c6', gold: '#ffd479' },
  neon: { sky: '#12002a', ground: '#1d0033', key: '#ff2e88', rim: '#00e5ff', fill: '#adff2f', stone: '#e6d9ff', gold: '#ffe066' },
} as const;

type Layers = { venues: boolean; facilities: boolean; gates: boolean };

function Dome({ y, r, glow, color, wire }: { y: number; r: number; glow: number; color: string; wire: boolean }) {
  return (
    <group position={[0, y, 0]}>
      <mesh castShadow>
        <sphereGeometry args={[r, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={glow} metalness={0.45} roughness={0.28} wireframe={wire} />
      </mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <mesh key={i} rotation={[0, (i * Math.PI) / 3, 0]} position={[0, r * 0.42, 0]}>
          <torusGeometry args={[r * 0.93, 0.04, 6, 28, Math.PI]} />
          <meshStandardMaterial color="#c9a06a" roughness={0.6} wireframe={wire} />
        </mesh>
      ))}
      <mesh position={[0, r + 0.3, 0]}>
        <coneGeometry args={[0.17, 0.7, 8]} />
        <meshStandardMaterial color="#ff6b35" emissive="#ff6b35" emissiveIntensity={glow * 1.4} wireframe={wire} />
      </mesh>
    </group>
  );
}

function Pin({ pin, glow, selected, onSelect, stone, gold, wire, scale }: {
  pin: MapPin; glow: number; selected: boolean; onSelect: (id: string) => void;
  stone: string; gold: string; wire: boolean; scale: number;
}) {
  const [x, , z] = pin.pos;
  const over = (e: { stopPropagation: () => void }) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; };
  const out = () => { document.body.style.cursor = 'auto'; };
  const click = (e: { stopPropagation: () => void }) => { e.stopPropagation(); onSelect(pin.id); };
  const windows = (w: number, y: number, zz: number) =>
    [-w / 3, 0, w / 3].map((wx) => (
      <mesh key={wx} position={[wx, y, zz]}>
        <boxGeometry args={[0.55, 1, 0.06]} />
        <meshStandardMaterial color={gold} emissive={gold} emissiveIntensity={1.4 + glow} toneMapped={false} />
      </mesh>
    ));

  return (
    <group position={[x, 0, z]} scale={scale} onPointerOver={over} onPointerOut={out} onClick={click}>
      {pin.kind === 'dome' && (
        <>
          <mesh castShadow receiveShadow position={[0, 1.7, 0]}>
            <boxGeometry args={[5.2, 3.4, 4.2]} />
            <meshStandardMaterial color={stone} roughness={0.72} wireframe={wire} />
          </mesh>
          {windows(4, 1.5, 2.13)}
          <Dome y={3.4} r={1.9} glow={glow} color={gold} wire={wire} />
          {[[-2.3, -1.8], [2.3, -1.8], [-2.3, 1.8], [2.3, 1.8]].map(([cx, cz]) => (
            <group key={`${cx}:${cz}`} position={[cx, 0, cz]}>
              <mesh position={[0, 3.5, 0]}><cylinderGeometry args={[0.42, 0.42, 0.9, 8]} /><meshStandardMaterial color="#c9a06a" wireframe={wire} /></mesh>
              <mesh position={[0, 4.1, 0]}><sphereGeometry args={[0.55, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={gold} emissive={gold} emissiveIntensity={glow} wireframe={wire} /></mesh>
            </group>
          ))}
        </>
      )}
      {pin.kind === 'block' && (
        <>
          <mesh castShadow receiveShadow position={[0, 1.5, 0]}>
            <boxGeometry args={[4.4, 3, 3.6]} />
            <meshStandardMaterial color={stone} roughness={0.75} wireframe={wire} />
          </mesh>
          <mesh castShadow position={[0, 3.15, 0]}><boxGeometry args={[4.7, 0.3, 3.9]} /><meshStandardMaterial color="#c9a06a" wireframe={wire} /></mesh>
          {windows(3.4, 1.4, 1.83)}
          <Dome y={3.3} r={0.85} glow={glow} color={gold} wire={wire} />
        </>
      )}
      {pin.kind === 'stage' && (
        <>
          <mesh castShadow position={[0, 0.8, 0]}><cylinderGeometry args={[3.4, 3.8, 1.6, 28]} /><meshStandardMaterial color="#ff6b35" emissive="#ff6b35" emissiveIntensity={glow} wireframe={wire} /></mesh>
          <mesh castShadow position={[0, 2.6, 0]}><coneGeometry args={[3.6, 2.2, 28]} /><meshStandardMaterial color={gold} emissive={gold} emissiveIntensity={glow * 0.8} wireframe={wire} /></mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 3.2, 5.4, 0]} rotation={[0, 0, s * 0.35]}>
              <coneGeometry args={[2.2, 9, 20, 1, true]} />
              <meshBasicMaterial color={s > 0 ? '#2a9d8f' : '#e63946'} transparent opacity={0.09} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} depthWrite={false} />
            </mesh>
          ))}
        </>
      )}
      {pin.kind === 'hostel' && (
        <>
          {[-1.4, 1.4].map((ox) => (
            <group key={ox} position={[ox, 0, 0]}>
              <mesh castShadow receiveShadow position={[0, 2.2, 0]}><boxGeometry args={[2, 4.4, 2.4]} /><meshStandardMaterial color="#c9a06a" roughness={0.8} wireframe={wire} /></mesh>
              {[1.2, 2.4, 3.6].map((y) => (
                <mesh key={y} position={[0, y, 1.23]}><boxGeometry args={[1.4, 0.35, 0.05]} /><meshStandardMaterial color={gold} emissive={gold} emissiveIntensity={1.2} toneMapped={false} /></mesh>
              ))}
            </group>
          ))}
        </>
      )}
      {pin.kind === 'facility' && (
        <>
          <mesh castShadow position={[0, 0.9, 0]}><boxGeometry args={[2.6, 1.8, 2.6]} /><meshStandardMaterial color="#2a9d8f" emissive="#2a9d8f" emissiveIntensity={glow} wireframe={wire} /></mesh>
          <mesh castShadow position={[0, 2.3, 0]}><coneGeometry args={[2, 1.1, 4]} /><meshStandardMaterial color={gold} wireframe={wire} /></mesh>
        </>
      )}
      {(pin.kind === 'gate' || pin.kind === 'checkin') && (
        <>
          {[-1.6, 1.6].map((px) => (
            <mesh key={px} castShadow position={[px, 1.6, 0]}><boxGeometry args={[0.8, 3.2, 0.8]} /><meshStandardMaterial color={stone} emissive="#e63946" emissiveIntensity={glow * 0.6} wireframe={wire} /></mesh>
          ))}
          <mesh castShadow position={[0, 3.4, 0]}><boxGeometry args={[4.2, 0.7, 1]} /><meshStandardMaterial color={gold} emissive={gold} emissiveIntensity={glow} wireframe={wire} /></mesh>
          <Dome y={3.75} r={0.62} glow={glow} color={gold} wire={wire} />
          {pin.kind === 'checkin' && <mesh castShadow position={[0, 0.7, 1.4]}><boxGeometry args={[2.4, 1.4, 1]} /><meshStandardMaterial color="#2a9d8f" emissive="#2a9d8f" emissiveIntensity={glow} wireframe={wire} /></mesh>}
        </>
      )}
      {pin.kind === 'barricade' && (
        <mesh castShadow position={[0, 0.5, 0]}><boxGeometry args={[7, 1, 0.5]} /><meshStandardMaterial color="#e63946" emissive="#e63946" emissiveIntensity={glow} wireframe={wire} /></mesh>
      )}
      {selected && (
        <mesh position={[0, 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[3.7, 4.3, 48]} />
          <meshBasicMaterial color={gold} transparent opacity={0.95} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
}

function Rig({ distance, pitch, controls }: { distance: number; pitch: number; controls: React.RefObject<OrbitControlsImpl | null> }) {
  const { camera } = useThree();
  useEffect(() => {
    const az = controls.current?.getAzimuthalAngle() ?? Math.PI / 4;
    const phi = (pitch * Math.PI) / 180;
    camera.position.set(
      distance * Math.cos(phi) * Math.sin(az),
      distance * Math.sin(phi),
      distance * Math.cos(phi) * Math.cos(az),
    );
    camera.updateProjectionMatrix();
    controls.current?.update();
  }, [distance, pitch, camera, controls]);
  return null;
}

function Rays({ color, power }: { color: string; power: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((s) => {
    if (ref.current) ref.current.rotation.y = Math.sin(s.clock.elapsedTime * 0.12) * 0.25;
  });
  return (
    <group ref={ref} position={[0, 16, -10]}>
      {[-8, 0, 8].map((x, i) => (
        <mesh key={x} position={[x, 0, i * 3]} rotation={[0.25, 0, x * 0.02]}>
          <coneGeometry args={[1.5, 8, 16, 1, true]} />
          <meshBasicMaterial color={color} transparent opacity={0.015 * power} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

export function Campus3D({ layers, audience, selectedId, onSelect, settings, onGl }: {
  layers: Layers; audience: AudienceType; selectedId: string | null;
  onSelect: (id: string) => void; settings: MapSettings; onGl: (gl: THREE.WebGLRenderer) => void;
}) {
  const controls = useRef<OrbitControlsImpl | null>(null);
  const pal = PALETTES[settings.palette];
  const inHouse = audience === 'in_house';
  const visible = useMemo(() => MAP_PINS.filter((p) => layers[LAYER_OF[p.kind]]), [layers]);
  const lit = (p: MapPin) => (inHouse ? p.kind === 'dome' || p.kind === 'block' || p.kind === 'stage' : p.kind === 'gate' || p.kind === 'checkin' || p.kind === 'hostel');
  const rad = (settings.sunAngle * Math.PI) / 180;
  const dpr: [number, number] = settings.quality === 'low' ? [1, 1] : settings.quality === 'medium' ? [1, 1.5] : [1, 2];

  useEffect(() => () => { document.body.style.cursor = 'auto'; }, []);

  return (
    <Canvas
      shadows={settings.quality !== 'low'}
      dpr={dpr}
      camera={{ position: [16, 12, 16], fov: 50 }}
      gl={{ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.15; onGl(gl); }}
    >
      <color attach="background" args={[pal.sky]} />
      <fogExp2 attach="fog" args={[pal.sky, settings.fog * 0.035]} />

      <ambientLight intensity={0.35 * settings.lightPower} color={pal.stone} />
      <directionalLight
        position={[Math.sin(rad) * 30, 26, Math.cos(rad) * 30]}
        intensity={settings.lightPower}
        color={pal.key}
        castShadow={settings.quality !== 'low'}
        shadow-mapSize-width={settings.quality === 'high' ? 2048 : 1024}
        shadow-mapSize-height={settings.quality === 'high' ? 2048 : 1024}
        shadow-camera-far={120}
      />
      <pointLight position={[-20, 12, -16]} intensity={1.4 * settings.lightPower} color={pal.rim} distance={90} />
      <pointLight position={[14, 8, -22]} intensity={1.1 * settings.lightPower} color={pal.fill} distance={80} />
      <spotLight position={[0, 22, 14]} angle={0.6} penumbra={0.8} intensity={2.2 * settings.lightPower} color={pal.gold} distance={90} />

      <Rays color={pal.key} power={settings.lightPower} />

      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[52, 64]} />
        {settings.quality === 'high' ? (
          <MeshReflectorMaterial
            resolution={1024} mixBlur={1} mixStrength={7} blur={[300, 90]}
            roughness={0.85} depthScale={1.1} minDepthThreshold={0.4} maxDepthThreshold={1.4}
            color={pal.ground} metalness={0.55} mirror={0}
          />
        ) : (
          <meshStandardMaterial color={pal.ground} roughness={0.95} metalness={0.2} />
        )}
      </mesh>

      {settings.grid && <gridHelper args={[104, 52, pal.gold, pal.rim]} position={[0, 0.02, 0]} />}

      <mesh position={[0, 0.04, 14]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.6, 34]} />
        <meshBasicMaterial color={pal.gold} transparent opacity={0.22} />
      </mesh>

      {[[-34, -20], [34, -24], [-30, 28], [36, 30]].map(([dx, dz], i) => (
        <mesh key={i} position={[dx, -0.8, dz]} scale={[12, 2.8, 8]}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshStandardMaterial color={pal.stone} roughness={1} wireframe={settings.wireframe} />
        </mesh>
      ))}

      <mesh position={[inHouse ? 0 : 2, 0.06, inHouse ? 4 : 24]} rotation={[-Math.PI / 2, 0, inHouse ? 0 : Math.PI / 5]}>
        <planeGeometry args={[1.3, inHouse ? 28 : 16]} />
        <meshBasicMaterial color={inHouse ? pal.gold : pal.rim} transparent opacity={0.75} toneMapped={false} />
      </mesh>

      {visible.map((pin) => (
        <Pin key={pin.id} pin={pin} glow={(lit(pin) ? 0.75 : 0.18) * settings.glow} selected={selectedId === pin.id}
          onSelect={onSelect} stone={pal.stone} gold={pal.gold} wire={settings.wireframe} scale={settings.scale} />
      ))}

      <Sparkles count={settings.particles} scale={[80, 24, 80]} size={2.6} speed={0.35} color={pal.gold} opacity={0.7} />

      <OrbitControls
        ref={controls} makeDefault enableDamping dampingFactor={0.07}
        minDistance={14} maxDistance={90} maxPolarAngle={Math.PI / 2.12}
        target={[0, 2, 0]} autoRotate={settings.orbitSpeed > 0} autoRotateSpeed={settings.orbitSpeed * 2}
      />
      <Rig distance={settings.distance} pitch={settings.pitch} controls={controls} />

      {settings.quality === 'high' && (
        <EffectComposer multisampling={4}>
          <Bloom intensity={settings.glow * 1.4} luminanceThreshold={0.22} luminanceSmoothing={0.35} mipmapBlur />
          <DepthOfField focusDistance={0.015} focalLength={0.06} bokehScale={2.6} />
          <Vignette eskil={false} offset={0.25} darkness={0.72} />
          <Noise opacity={0.045} />
        </EffectComposer>
      )}
      {settings.quality === 'medium' && (
        <EffectComposer multisampling={0}>
          <Bloom intensity={settings.glow * 1.4} luminanceThreshold={0.22} luminanceSmoothing={0.35} mipmapBlur />
          <Vignette eskil={false} offset={0.25} darkness={0.72} />
          <Noise opacity={0.045} />
        </EffectComposer>
      )}
    </Canvas>
  );
}