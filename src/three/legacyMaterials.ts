// Ported from the `souvenirs-du-futur` workspace (three.js) for NEXUS 0646.
// Shared, cached procedural assets: geometry, materials and canvas textures.
// Everything is generated in code — no external textures, no downloads.

import * as THREE from 'three';

type V3 = [number, number, number];

/* ------------------------------------------------------------------ */
/*  Geometry cache                                                     */
/* ------------------------------------------------------------------ */

const geoCache = new Map<string, THREE.BufferGeometry>();

function cachedGeo(key: string, factory: () => THREE.BufferGeometry): THREE.BufferGeometry {
  const hit = geoCache.get(key);
  if (hit) return hit;
  const made = factory();
  geoCache.set(key, made);
  return made;
}

export const GEO = {
  box: () => cachedGeo('box', () => new THREE.BoxGeometry(1, 1, 1)),
  sphere: () => cachedGeo('sphere', () => new THREE.SphereGeometry(0.5, 20, 14)),
  sphereLo: () => cachedGeo('sphereLo', () => new THREE.SphereGeometry(0.5, 10, 7)),
  cyl: () => cachedGeo('cyl', () => new THREE.CylinderGeometry(0.5, 0.5, 1, 20)),
  cylLo: () => cachedGeo('cylLo', () => new THREE.CylinderGeometry(0.5, 0.5, 1, 8)),
  cone: () => cachedGeo('cone', () => new THREE.ConeGeometry(0.5, 1, 16)),
  torus: () => cachedGeo('torus', () => new THREE.TorusGeometry(0.5, 0.16, 10, 28)),
  torusThin: () => cachedGeo('torusThin', () => new THREE.TorusGeometry(0.5, 0.045, 6, 32)),
  plane: () => cachedGeo('plane', () => new THREE.PlaneGeometry(1, 1)),
  ring: () => cachedGeo('ring', () => new THREE.RingGeometry(0.35, 0.5, 32)),
  icosa: () => cachedGeo('icosa', () => new THREE.IcosahedronGeometry(0.5, 0)),
  dodeca: () => cachedGeo('dodeca', () => new THREE.DodecahedronGeometry(0.5, 0)),
  hex: () => cachedGeo('hex', () => new THREE.CircleGeometry(0.5, 6)),
  capsule: () => cachedGeo('capsule', () => new THREE.CapsuleGeometry(0.25, 0.5, 4, 8)),
};

/* ------------------------------------------------------------------ */
/*  Material cache                                                     */
/* ------------------------------------------------------------------ */

const matCache = new Map<string, THREE.Material>();

export function std(
  color: THREE.ColorRepresentation,
  opts: THREE.MeshStandardMaterialParameters = {},
): THREE.MeshStandardMaterial {
  const key = `std:${color}:${JSON.stringify(opts)}`;
  const hit = matCache.get(key);
  if (hit) return hit as THREE.MeshStandardMaterial;
  const made = new THREE.MeshStandardMaterial({ color, roughness: 0.52, metalness: 0.15, flatShading: true, ...opts });
  matCache.set(key, made);
  return made;
}

export function glow(
  color: THREE.ColorRepresentation,
  opts: THREE.MeshBasicMaterialParameters = {},
): THREE.MeshBasicMaterial {
  const key = `glow:${color}:${JSON.stringify(opts)}`;
  const hit = matCache.get(key);
  if (hit) return hit as THREE.MeshBasicMaterial;
  const made = new THREE.MeshBasicMaterial({ color, toneMapped: false, ...opts });
  matCache.set(key, made);
  return made;
}

export function glass(
  color: THREE.ColorRepresentation,
  opts: THREE.MeshPhysicalMaterialParameters = {},
): THREE.MeshPhysicalMaterial {
  const key = `glass:${color}:${JSON.stringify(opts)}`;
  const hit = matCache.get(key);
  if (hit) return hit as THREE.MeshPhysicalMaterial;
  const made = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.12,
    metalness: 0.1,
    transmission: 0,
    transparent: true,
    opacity: 0.42,
    ...opts,
  });
  matCache.set(key, made);
  return made;
}

export function metal(
  color: THREE.ColorRepresentation,
  opts: THREE.MeshStandardMaterialParameters = {},
): THREE.MeshStandardMaterial {
  const key = `metal:${color}:${JSON.stringify(opts)}`;
  const hit = matCache.get(key);
  if (hit) return hit as THREE.MeshStandardMaterial;
  const made = new THREE.MeshStandardMaterial({ color, roughness: 0.24, metalness: 0.9, ...opts });
  matCache.set(key, made);
  return made;
}

/** Add a child mesh with transform in one call — keeps factories terse. */
export function add(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  material: THREE.Material,
  position: V3 = [0, 0, 0],
  rotation: V3 = [0, 0, 0],
  scale: V3 | number = [1, 1, 1],
): THREE.Mesh {
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  if (typeof scale === 'number') mesh.scale.setScalar(scale);
  else mesh.scale.set(...scale);
  parent.add(mesh);
  return mesh;
}

/* ------------------------------------------------------------------ */
/*  Procedural textures (canvas → CanvasTexture), cached & reused      */
/* ------------------------------------------------------------------ */

const texCache = new Map<string, THREE.Texture>();

export function glowTexture(color = '#7fd1ff', { size = 128, softness = 0.9 } = {}): THREE.Texture {
  const key = `glow-${color}-${size}-${softness}`;
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, color);
    g.addColorStop(0.28, color);
    g.addColorStop(1, 'transparent');
    ctx.globalAlpha = softness;
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, tex);
  return tex;
}

/** Soft radial floor disc for fake light pools under pedestals. */
export function poolTexture(color = 'rgba(127,209,255,0.55)', size = 128): THREE.Texture {
  const key = `pool-${color}-${size}`;
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(c);
  texCache.set(key, tex);
  return tex;
}

/** Fake volumetric light-shaft texture: soft trapezoid that fades at every edge. */
export function coneTexture(color = '127,209,255'): THREE.Texture {
  const key = `shaft-${color}`;
  const hit = texCache.get(key);
  if (hit) return hit;
  const w = 128;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (ctx) {
    const smooth = (a: number, b: number, x: number) => {
      const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
      return k * k * (3 - 2 * k);
    };
    for (let y = 0; y < h; y++) {
      const t = y / h;
      const halfWidth = (0.18 + t * 0.46) * (w / 2);
      const fade = smooth(0, 0.12, t) * (1 - smooth(0.5, 1, t));
      const a0 = (0.34 * fade).toFixed(3);
      const a1 = (0.46 * fade).toFixed(3);
      const cx = w / 2;
      const g = ctx.createLinearGradient(cx - halfWidth, 0, cx + halfWidth, 0);
      g.addColorStop(0, `rgba(${color},0)`);
      g.addColorStop(0.3, `rgba(${color},${a0})`);
      g.addColorStop(0.5, `rgba(${color},${a1})`);
      g.addColorStop(0.7, `rgba(${color},${a0})`);
      g.addColorStop(1, `rgba(${color},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(0, y, w, 1);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, tex);
  return tex;
}

export function colorToRgb(hex: string | number): string {
  if (typeof hex === 'number') return `${(hex >> 16) & 255},${(hex >> 8) & 255},${hex & 255}`;
  const h = hex.replace('#', '');
  return `${parseInt(h.slice(0, 2), 16)},${parseInt(h.slice(2, 4), 16)},${parseInt(h.slice(4, 6), 16)}`;
}
