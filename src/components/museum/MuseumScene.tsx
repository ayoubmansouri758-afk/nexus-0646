// The 3D corridor (Part 03 §3). Loaded lazily, only when the visitor enters the museum.
// Built from primitives and procedural canvas textures: no GLB, no downloads.
// Pedestal exhibits are adapted from the `souvenirs-du-futur` three.js workspace.
// The scene is decorative; all content lives in the DOM (YearPanel).

import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ERA_CONFIG, getEra, yearToZ, clampYear, type Palette } from '../../scenes/eras';
import { useExperience } from '../../stores/useExperience';
import { useTimeline } from '../../stores/useTimeline';
import { useMuseum } from '../../stores/useMuseum';
import type { Quality } from '../../hooks/useLowPower';
import { LegacyExhibits } from './LegacyExhibits';

const ARCH_STEP = 4;
const ARCH_COUNT = 14; // z = 4 … -48

interface SceneProps {
  quality: Exclude<Quality, '2d'>;
  reducedMotion: boolean;
  active: boolean;
}

const DPR: Record<SceneProps['quality'], number | [number, number]> = { high: [1, 1.5], medium: 1, low: 0.75 };

/**
 * Smoothly carries the camera along the corridor, with a walking bob and pointer parallax.
 * Scrolling the mouse wheel over the 3D backdrop walks through time: the corridor and its
 * exhibits slide past while the year panel follows. Overlays (panels, timeline) keep their
 * own scrolling because the listener only reacts to the canvas itself.
 */
function CameraRig({ reducedMotion }: { reducedMotion: boolean }) {
  const year = useTimeline((s) => s.currentYear);
  const setYear = useTimeline((s) => s.setYear);
  const target = yearToZ(year) + 6;
  const { camera, gl } = useThree();
  const first = useRef(true);
  const acc = useRef(0);

  useEffect(() => {
    const el = gl.domElement;
    const onWheel = (e: WheelEvent) => {
      if (e.target !== el) return; // let scrollable overlays handle their own wheel
      e.preventDefault();
      acc.current += e.deltaY;
      if (Math.abs(acc.current) < 80) return;
      const dir = Math.sign(acc.current);
      acc.current = 0;
      setYear(clampYear(useTimeline.getState().currentYear + dir));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [gl, setYear]);

  useFrame((state, delta) => {
    if (first.current || reducedMotion) {
      camera.position.z = target;
      first.current = false;
    } else {
      // ≈1.2 s to settle, eased
      camera.position.z = THREE.MathUtils.damp(camera.position.z, target, 3.2, delta);
    }
    const moving = Math.abs(camera.position.z - target) > 0.02;
    camera.position.y = 1.6 + (!reducedMotion && moving ? Math.sin(state.clock.elapsedTime * 2 * Math.PI) * 0.02 : 0);
    if (!reducedMotion) {
      camera.rotation.y = THREE.MathUtils.damp(camera.rotation.y, -state.pointer.x * 0.04, 4, delta);
      camera.rotation.x = THREE.MathUtils.damp(camera.rotation.x, state.pointer.y * 0.02, 4, delta);
    }
  });
  return null;
}

/** Fog and lights fade to the era palette over ~600 ms (the era "breath"). */
function EraLighting({ palette, light }: { palette: Palette; light: boolean }) {
  const { scene } = useThree();
  const key = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const spot = useRef<THREE.PointLight>(null);
  const goal = useMemo(
    () => ({
      fog: new THREE.Color(palette.fog),
      key: new THREE.Color(palette.key),
      fill: new THREE.Color(palette.fill),
      accent: new THREE.Color(palette.accent),
    }),
    [palette],
  );

  useEffect(() => {
    if (!scene.fog) scene.fog = new THREE.Fog(goal.fog.clone(), 4, 26);
    if (!(scene.background instanceof THREE.Color)) scene.background = goal.fog.clone();
  }, [scene, goal]);

  useFrame((state, delta) => {
    const k = 1 - Math.exp(-delta * 5);
    (scene.fog as THREE.Fog).color.lerp(goal.fog, k);
    (scene.background as THREE.Color).lerp(goal.fog, k);
    key.current?.color.lerp(goal.key, k);
    hemi.current?.color.lerp(goal.fill, k);
    if (spot.current) {
      spot.current.color.lerp(goal.accent, k);
      spot.current.position.z = state.camera.position.z - 7;
    }
  });

  return (
    <>
      <hemisphereLight ref={hemi} args={[palette.fill, light ? '#c1c9d8' : '#05070f', light ? 1.1 : 0.55]} />
      <directionalLight ref={key} position={[2, 6, 4]} intensity={light ? 1.6 : 1.1} color={palette.key} />
      <pointLight ref={spot} position={[0, 2.6, -2]} intensity={light ? 6 : 14} distance={12} decay={2} color={palette.accent} />
    </>
  );
}

/** Arches, floor and walls: the corridor shell. Exhibits come from LegacyExhibits. */
function Corridor({ palette }: { palette: Palette }) {
  const arches = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const m = new THREE.Matrix4();
    for (let i = 0; i < ARCH_COUNT; i++) {
      m.makeTranslation(0, 0, 4 - i * ARCH_STEP);
      arches.current?.setMatrixAt(i, m);
    }
    if (arches.current) arches.current.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, -22]}>
        <planeGeometry args={[8, 64]} />
        <meshStandardMaterial color={palette.floor} roughness={0.85} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 4, 2.5, -22]} rotation-y={(-side * Math.PI) / 2}>
          <planeGeometry args={[64, 5]} />
          <meshStandardMaterial color={palette.wall} roughness={0.95} />
        </mesh>
      ))}
      <instancedMesh ref={arches} args={[undefined, undefined, ARCH_COUNT]}>
        <torusGeometry args={[3.2, 0.06, 8, 48, Math.PI]} />
        <meshStandardMaterial color="#c9a46a" metalness={0.8} roughness={0.35} />
      </instancedMesh>
      <mesh position={[0, 2.2, -47]}>
        <torusGeometry args={[1.4, 0.05, 12, 64]} />
        <meshBasicMaterial color="#5fe3d6" />
      </mesh>
    </group>
  );
}

function Dust({ count, reducedMotion, color }: { count: number; reducedMotion: boolean; color: string }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const a = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      a[i * 3] = (Math.random() - 0.5) * 7;
      a[i * 3 + 1] = Math.random() * 4;
      a[i * 3 + 2] = 4 - Math.random() * 52;
    }
    return a;
  }, [count]);
  useFrame((_, delta) => {
    if (!reducedMotion && ref.current) ref.current.rotation.y += delta * 0.01;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.03} color={color} transparent opacity={0.5} depthWrite={false} />
    </points>
  );
}

/** Drops to medium after 3 s under 45 fps, to the 2D gallery after 5 s under 30 fps. */
function FpsWatchdog() {
  const setDegraded = useMuseum((s) => s.setDegraded);
  const acc = useRef({ frames: 0, time: 0, slow: 0, verySlow: 0 });
  useFrame((_, delta) => {
    const a = acc.current;
    a.frames++;
    a.time += delta;
    if (a.time < 1) return;
    const fps = a.frames / a.time;
    a.frames = 0;
    a.time = 0;
    a.slow = fps < 45 ? a.slow + 1 : 0;
    a.verySlow = fps < 30 ? a.verySlow + 1 : 0;
    const current = useMuseum.getState().degraded;
    if (a.verySlow >= 5) setDegraded('2d');
    else if (a.slow >= 3 && current === null) setDegraded('medium');
  });
  return null;
}

export default function MuseumScene({ quality, reducedMotion, active }: SceneProps) {
  const year = useTimeline((s) => s.currentYear);
  const era = ERA_CONFIG[getEra(year)];
  const light = useExperience((s) => s.theme) === 'light';
  const palette = light ? era.paletteLight : era.palette;
  return (
    <Canvas
      className="museum-canvas"
      dpr={DPR[quality]}
      gl={{ antialias: quality !== 'low', powerPreference: 'high-performance' }}
      camera={{ fov: 55, near: 0.1, far: 60, position: [0, 1.6, 6] }}
      frameloop={active ? 'always' : 'never'}
    >
      <CameraRig reducedMotion={reducedMotion} />
      <EraLighting key={light ? "day" : "night"} palette={palette} light={light} />
      <Corridor palette={palette} />
      <LegacyExhibits quality={quality} reducedMotion={reducedMotion} light={light} />
      <Dust count={quality === 'high' ? 120 : 40} reducedMotion={reducedMotion} color={light ? '#9a7437' : '#ecd6b0'} />
      <FpsWatchdog />
    </Canvas>
  );
}
