// Ported from the `souvenirs-du-futur` workspace (three.js) for NEXUS 0646.
// Pedestal: dark stone plinth, glowing rim, fake volumetric shaft and floor pool.

import * as THREE from 'three';
import { GEO, std, glow, add, glowTexture, coneTexture, poolTexture, colorToRgb } from './legacyMaterials';

export interface PedestalHandle extends THREE.Group {
  userData: {
    silhouette: THREE.Group;
    pool: THREE.Mesh;
    cone: THREE.Group;
    color: string;
  };
}

export function createPedestal({ color = '#7fd1ff', size = 1 } = {}): PedestalHandle {
  const group = new THREE.Group();
  group.userData.isPedestal = true;

  add(group, GEO.cyl(), std(0x0e1526, { roughness: 0.85, metalness: 0.05 }), [0, 0.09, 0], [0, 0, 0], [1.5 * size, 0.18, 1.5 * size]);
  add(group, GEO.cyl(), std(0x131d36, { roughness: 0.8, metalness: 0.08 }), [0, 0.55, 0], [0, 0, 0], [1.02 * size, 0.76, 1.02 * size]);
  add(group, GEO.cyl(), std(0x18233f, { roughness: 0.7, metalness: 0.1 }), [0, 0.94, 0], [0, 0, 0], [1.14 * size, 0.05, 1.14 * size]);

  const rimGeo = new THREE.TorusGeometry(0.57, 0.012, 6, 40);
  const rim = add(group, rimGeo, glow(color, { transparent: true, opacity: 0.75 }), [0, 0.985, 0], [Math.PI / 2, 0, 0], [1.02 * size, 1.02 * size, 1.4 * size]);
  rim.material = rim.material as THREE.MeshBasicMaterial;
  rim.material.toneMapped = false;
  rim.userData.rim = true;

  const pool = new THREE.Mesh(
    new THREE.PlaneGeometry(5 * size, 5 * size),
    new THREE.MeshBasicMaterial({
      map: poolTexture(`rgba(${colorToRgb(color)},0.5)`),
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  pool.rotation.x = -Math.PI / 2;
  pool.position.y = 0.02;
  group.add(pool);

  const shaft = new THREE.Group();
  const shaftMat = new THREE.MeshBasicMaterial({
    map: coneTexture(colorToRgb(color)),
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  for (const ry of [0, Math.PI / 3, (Math.PI * 2) / 3]) {
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(2.6 * size, 3.4), shaftMat);
    plane.rotation.y = ry;
    plane.position.y = 1.7;
    shaft.add(plane);
  }
  group.add(shaft);

  const silhouette = new THREE.Group();
  const edges = new THREE.EdgesGeometry(new THREE.OctahedronGeometry(0.42, 0));
  const wire = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.65 }));
  wire.position.y = 1.85;
  silhouette.add(wire);
  silhouette.userData.wire = wire;
  const labelSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: glowTexture('#7fd1ff', { size: 64, softness: 0.35 }), transparent: true, opacity: 0.22, depthWrite: false }),
  );
  labelSprite.scale.setScalar(1.1);
  labelSprite.position.y = 1.85;
  silhouette.add(labelSprite);
  group.add(silhouette);
  silhouette.visible = false;

  group.userData.silhouette = silhouette;
  group.userData.pool = pool;
  group.userData.cone = shaft;
  group.userData.color = color;

  return group as PedestalHandle;
}

export function setPedestalEmpty(pedestal: PedestalHandle, empty: boolean): void {
  pedestal.userData.silhouette.visible = empty;
  (pedestal.userData.pool.material as THREE.MeshBasicMaterial).opacity = empty ? 0.32 : 0.7;
}
