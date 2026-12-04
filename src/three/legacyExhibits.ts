// Ported from the `souvenirs-du-futur` workspace (three.js) for NEXUS 0646.
// Procedural, low-poly exhibit factories — one distinct model per milestone.
// Every factory returns a Group centred at its own origin, ready to sit on a
// pedestal and rotate slowly.

import * as THREE from 'three';
import { GEO, std, glow, glass, metal, add } from './legacyMaterials';

function ringGeo(r = 0.5, tube = 0.05) {
  return new THREE.TorusGeometry(r, tube, 8, 40);
}

/* ------------------------------------------------------------------ */
/*  Era 1                                                              */
/* ------------------------------------------------------------------ */

/** 2006 — social graph + cloud: node web with a cloud above. */
function networkWeaver() {
  const g = new THREE.Group();
  const nodes = new THREE.Group();
  const positions: THREE.Vector3[] = [];
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = i % 2 ? 0.42 : 0.62;
    positions.push(new THREE.Vector3(Math.cos(a) * r, 0.22 + Math.sin(i * 2.4) * 0.12, Math.sin(a) * r));
  }
  const sphereGeo = new THREE.SphereGeometry(0.055, 10, 8);
  positions.forEach((p, i) => {
    add(nodes, sphereGeo, glow(i % 3 === 0 ? '#ffd65a' : '#7fd1ff'), [p.x, p.y, p.z]);
  });
  const lineMat = new THREE.LineBasicMaterial({ color: 0x4d9fe8, transparent: true, opacity: 0.65 });
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < n; i++) {
    const next = (i + 1) % n;
    pts.push(positions[i]!.clone(), positions[next]!.clone());
    if (i % 2 === 0) pts.push(positions[i]!.clone(), positions[(i + 4) % n]!.clone());
  }
  const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
  nodes.add(new THREE.LineSegments(lineGeo, lineMat));
  g.add(nodes);

  const cloud = new THREE.Group();
  const cloudMat = glow('#bfe3ff', { transparent: true, opacity: 0.85 });
  ([[0, 0, 0, 0.16], [0.15, 0.04, 0.03, 0.12], [-0.15, 0.03, -0.02, 0.13], [0.02, 0.1, -0.05, 0.11]] as const).forEach(
    ([x, y, z, s]) => {
      add(cloud, GEO.sphereLo(), cloudMat, [x, y, z], [0, 0, 0], s * 3.4);
    },
  );
  cloud.position.y = 0.86;
  g.add(cloud);
  g.userData.spin = nodes;
  return g;
}

/** 2007 — phone slab: rounded black slab, glass screen with icon grid, home button. */
function iphone() {
  const g = new THREE.Group();
  const body = add(g, GEO.box(), std(0x1b1e28, { roughness: 0.35, metalness: 0.65 }), [0, 0.55, 0], [0, 0.18, 0], [0.62, 1.14, 0.075]);
  add(g, GEO.box(), std(0x0a0c12, { roughness: 0.4, metalness: 0.5 }), [0, 0.55, 0.038], [0, 0.18, 0], [0.54, 1.04, 0.02]);
  add(g, GEO.box(), glow('#123a6b'), [0, 0.57, 0.052], [0, 0.18, 0], [0.49, 0.86, 0.01]);
  const colors = ['#ffd65a', '#7fd1ff', '#ff9ec7', '#7cffd9', '#b9afff', '#ff7b6b', '#9bd77f', '#ffffff'];
  let idx = 0;
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      if (row === 2 && col === 1) continue;
      const icon = add(g, GEO.box(), glow(colors[idx++ % colors.length]!), [-0.15 + col * 0.15, 0.83 - row * 0.17, 0.06], [0, 0.18, 0], [0.1, 0.1, 0.012]);
      icon.rotation.y = 0.18;
    }
  }
  add(g, GEO.cyl(), std(0x2c3140), [0, 0.09, 0.055], [Math.PI / 2, 0, 0.18], [0.1, 0.02, 0.1]);
  g.userData.spin = body;
  return g;
}

/** 2008 — Roadster: low-slung EV with glowing battery pack. */
function roadster() {
  const g = new THREE.Group();
  const red = std(0xd7263d, { roughness: 0.32, metalness: 0.55 });
  const dark = std(0x11131c, { roughness: 0.6 });
  add(g, GEO.box(), red, [0, 0.32, 0], [0, 0, 0], [1.28, 0.22, 0.56]);
  add(g, GEO.box(), red, [0.42, 0.44, 0], [0, 0, -0.18], [0.46, 0.14, 0.5]);
  add(g, GEO.box(), glass('#9fdcff', { opacity: 0.8 }), [-0.06, 0.5, 0], [0, 0, 0], [0.5, 0.16, 0.42]);
  add(g, GEO.box(), dark, [0, 0.17, 0], [0, 0, 0], [1.16, 0.1, 0.5]);
  const wheelGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.1, 16);
  ([[-0.4, -0.26], [0.4, -0.26], [-0.4, 0.26], [0.4, 0.26]] as const).forEach(([x, z]) => {
    add(g, wheelGeo, dark, [x, 0.16, z], [Math.PI / 2, 0, 0]);
    add(g, wheelGeo, metal(0xb9c4e4, { roughness: 0.4 }), [x, 0.16, z], [Math.PI / 2, 0, 0], [0.55, 0.55, 0.55]);
  });
  add(g, GEO.box(), glow('#7cffd9'), [0, 0.11, 0], [0, 0, 0], [0.9, 0.03, 0.34]);
  add(g, GEO.box(), glow('#ff5a4e'), [0.63, 0.32, 0], [0, 0, 0], [0.03, 0.06, 0.5]);
  g.userData.spin = g;
  g.position.y = 0.2;
  return g;
}

/** 2012 — Curiosity: six-wheeled rover with mast camera. */
function curiosity() {
  const g = new THREE.Group();
  const bodyMat = metal(0xd8dde6, { roughness: 0.55, metalness: 0.4 });
  const dark = std(0x30343e);
  add(g, GEO.box(), bodyMat, [0, 0.4, 0], [0, 0, 0], [0.72, 0.26, 0.5]);
  add(g, GEO.box(), std(0x2a2e38), [0, 0.27, 0], [0, 0, 0], [0.6, 0.08, 0.44]);
  add(g, GEO.cyl(), dark, [0.28, 0.62, 0], [0, 0, 0], [0.035, 0.32, 0.035]);
  add(g, GEO.sphereLo(), dark, [0.28, 0.8, 0], [0, 0, 0], 0.14);
  add(g, GEO.cyl(), glow('#7fd1ff'), [0.35, 0.8, 0], [0, 0, Math.PI / 2], [0.05, 0.02, 0.05]);
  add(g, GEO.box(), bodyMat, [0.4, 0.32, 0.14], [0, 0, -0.4], [0.2, 0.03, 0.1]);
  const wheelGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.08, 12);
  [-0.28, 0, 0.28].forEach((x) => {
    [-0.29, 0.29].forEach((z) => {
      add(g, wheelGeo, dark, [x, 0.14, z], [Math.PI / 2, 0, 0]);
      add(g, wheelGeo, metal(0xd8dde6, { roughness: 0.7 }), [x, 0.14, z], [Math.PI / 2, 0, 0], [0.6, 0.6, 0.6]);
    });
  });
  g.rotation.z = -0.02;
  g.userData.spin = g;
  return g;
}

/** 2015 — Falcon booster: white cylinder, black legs, standing on platform. */
function falcon() {
  const g = new THREE.Group();
  const white = std(0xeef2f7, { roughness: 0.45 });
  const black = std(0x14161d);
  add(g, GEO.cyl(), white, [0, 0.62, 0], [0, 0, 0], [0.2, 0.92, 0.2]);
  add(g, GEO.cyl(), black, [0, 0.14, 0], [0, 0, 0], [0.22, 0.1, 0.22]);
  add(g, GEO.cyl(), std(0xc9d1dc), [0, 1.12, 0], [0, 0, 0], [0.21, 0.04, 0.21]);
  add(g, GEO.cone(), std(0xf5f7fb), [0, 1.2, 0], [0, 0, 0], [0.16, 0.14, 0.16]);
  ([[0.16, 0], [-0.16, 0], [0, 0.16], [0, -0.16]] as const).forEach(([x, z]) => {
    add(g, GEO.box(), black, [x, 1.02, z], [0, 0, 0], [0.1, 0.08, 0.02]);
  });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    add(g, GEO.box(), black, [Math.cos(a) * 0.17, 0.28, Math.sin(a) * 0.17], [Math.sin(a) * 0.5, -a, Math.cos(a) * 0.5], [0.05, 0.3, 0.05]);
  }
  add(g, GEO.cyl(), std(0x2a3350, { roughness: 0.8 }), [0, 0.02, 0], [0, 0, 0], [0.85, 0.04, 0.85]);
  add(g, GEO.ring(), glow('#ffd65a'), [0, 0.05, 0], [-Math.PI / 2, 0, 0], [1.4, 1.4, 1.4]);
  g.userData.spin = g;
  return g;
}

/* ------------------------------------------------------------------ */
/*  Era 2                                                              */
/* ------------------------------------------------------------------ */

/** 2020 — mRNA: vertical double helix with base pairs. */
function helix() {
  const g = new THREE.Group();
  const a = new THREE.Group();
  const strandGeo = new THREE.SphereGeometry(0.05, 8, 6);
  const rungs: THREE.Vector3[] = [];
  const turns = 2.4;
  const steps = 22;
  for (let i = 0; i < steps; i++) {
    const t = i / steps;
    const ang = t * Math.PI * 2 * turns;
    const y = t * 1.05;
    add(a, strandGeo, glow(i % 2 ? '#7fd1ff' : '#7cffd9'), [Math.cos(ang) * 0.26, y, Math.sin(ang) * 0.26]);
    add(a, strandGeo, glow(i % 2 ? '#7cffd9' : '#7fd1ff'), [-Math.cos(ang) * 0.26, y, -Math.sin(ang) * 0.26]);
    if (i % 2 === 0) {
      rungs.push(new THREE.Vector3(Math.cos(ang) * 0.26, y, Math.sin(ang) * 0.26));
      rungs.push(new THREE.Vector3(-Math.cos(ang) * 0.26, y, -Math.sin(ang) * 0.26));
    }
  }
  a.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(rungs), new THREE.LineBasicMaterial({ color: 0xffd65a, transparent: true, opacity: 0.6 })));
  g.add(a);
  add(g, GEO.cyl(), std(0x1a2440, { roughness: 0.7 }), [0, 0.04, 0], [0, 0, 0], [0.5, 0.06, 0.5]);
  g.userData.spin = a;
  return g;
}

/** 2021 — James Webb: 18 golden hex mirrors + sunshield. */
function webb() {
  const g = new THREE.Group();
  const goldMat = metal(0xd9b45c, { roughness: 0.22 });
  const mirror = new THREE.Group();
  const hexGeo = new THREE.CylinderGeometry(0.115, 0.115, 0.03, 6);
  const layout = [[0, 0], [0.2, 0], [-0.2, 0], [0.1, 0.17], [-0.1, 0.17], [0.1, -0.17], [-0.1, -0.17], [0.3, 0.17], [-0.3, 0.17], [0.3, -0.17], [-0.3, -0.17], [0, 0.34], [0, -0.34], [0.2, -0.34], [-0.2, -0.34], [0.2, 0.34], [-0.2, 0.34], [0.4, 0]];
  layout.forEach(([x, y]) => {
    const h = add(mirror, hexGeo, goldMat, [x!, y!, 0], [Math.PI / 2, 0, 0]);
    h.rotation.z = Math.PI / 6;
  });
  mirror.position.y = 0.74;
  mirror.rotation.x = -0.16;
  g.add(mirror);
  for (let i = 0; i < 5; i++) {
    add(g, GEO.box(), std(i % 2 ? 0x9fb4d6 : 0xd7e3f2, { transparent: true, opacity: 0.55, roughness: 0.7 }), [(i - 2) * 0.02, 0.12 + i * 0.045, (i - 2) * 0.01], [0, Math.PI / 4, 0], [0.62 - i * 0.03, 0.012, 0.62 - i * 0.03]);
  }
  add(g, GEO.cyl(), metal(0xaab4c8), [0, 0.36, 0], [0, 0, 0], [0.05, 0.35, 0.05]);
  g.userData.spin = g;
  return g;
}

/** 2022 — Neural orb: faceted sphere with orbiting electrons. */
function neuralOrb() {
  const g = new THREE.Group();
  const orb = new THREE.Group();
  add(orb, GEO.icosa(), glass('#b9afff', { opacity: 0.65, roughness: 0.1 }), [0, 0, 0], [0, 0, 0], 0.7);
  add(orb, GEO.icosa(), glow('#4f46e5', { wireframe: true }), [0, 0, 0], [0, 0.4, 0], 0.72);
  add(orb, GEO.sphereLo(), glow('#ffd65a'), [0, 0, 0], [0, 0, 0], 0.16);
  const ringA = add(orb, ringGeo(0.52, 0.008), glow('#7fd1ff'), [0, 0, 0], [1.2, 0.2, 0]);
  const ringB = add(orb, ringGeo(0.58, 0.008), glow('#b9afff'), [0, 0, 0], [-0.6, 0.9, 0.4]);
  add(orb, GEO.sphereLo(), glow('#ffffff'), [0.5, 0.1, 0.2], [0, 0, 0], 0.05);
  add(orb, GEO.sphereLo(), glow('#7fd1ff'), [-0.3, -0.2, 0.45], [0, 0, 0], 0.045);
  orb.position.y = 0.72;
  g.add(orb);
  g.userData.spin = orb;
  g.userData.rings = [ringA, ringB];
  return g;
}

/** 2023 — Wind turbine + solar panel + battery = green grid. */
function greenGrid() {
  const g = new THREE.Group();
  const white = std(0xe8eef6, { roughness: 0.4 });
  add(g, GEO.cyl(), white, [-0.34, 0.5, 0], [0, 0, 0], [0.045, 1.0, 0.045]);
  const rotor = new THREE.Group();
  add(rotor, GEO.sphereLo(), white, [0, 0, 0], [0, 0, 0], 0.07);
  for (let i = 0; i < 3; i++) {
    const blade = add(rotor, GEO.box(), white, [0, 0, 0], [0, 0, (i / 3) * Math.PI * 2]);
    blade.position.set(Math.sin((i / 3) * Math.PI * 2) * 0.18, Math.cos((i / 3) * Math.PI * 2) * 0.18, 0);
    blade.scale.set(0.028, 0.36, 0.012);
    blade.rotation.z = (i / 3) * Math.PI * 2;
  }
  rotor.position.set(-0.34, 1.0, 0.04);
  g.add(rotor);
  g.userData.rotor = rotor;
  add(g, GEO.box(), std(0x1d4fa0, { roughness: 0.25, metalness: 0.6 }), [0.32, 0.4, 0], [0, 0.3, -0.5], [0.5, 0.02, 0.34]);
  add(g, GEO.box(), glow('#7fd1ff', { transparent: true, opacity: 0.3 }), [0.32, 0.415, 0], [0, 0.3, -0.5], [0.48, 0.005, 0.32]);
  add(g, GEO.cyl(), metal(0x8a93a8), [0.32, 0.2, 0], [0, 0, 0], [0.02, 0.4, 0.02]);
  add(g, GEO.box(), std(0x2a3350, { roughness: 0.4 }), [0, 0.14, 0.28], [0, 0, 0], [0.2, 0.24, 0.12]);
  add(g, GEO.box(), glow('#7cffd9'), [0, 0.18, 0.34], [0, 0, 0], [0.14, 0.04, 0.01]);
  add(g, GEO.cyl(), std(0x1a2030), [0, 0.02, 0], [0, 0, 0], [0.62, 0.03, 0.5]);
  g.userData.spin = null;
  return g;
}

/* ------------------------------------------------------------------ */
/*  Era 3 (speculative, holographic)                                   */
/* ------------------------------------------------------------------ */

/** 2038 — crewed Mars ship. */
function marsShip() {
  const g = new THREE.Group();
  const hull = std(0xdfe6f2, { roughness: 0.35, metalness: 0.5 });
  add(g, GEO.cyl(), hull, [0, 0.6, 0], [0, 0, 0], [0.24, 0.9, 0.24]);
  add(g, GEO.cone(), hull, [0, 1.1, 0], [0, 0, 0], [0.24, 0.24, 0.24]);
  add(g, GEO.torus(), glow('#ff8a5c'), [0, 0.5, 0], [Math.PI / 2, 0, 0], [0.62, 0.62, 0.62]);
  add(g, GEO.torus(), glow('#7fd1ff', { transparent: true, opacity: 0.6 }), [0, 0.3, 0], [Math.PI / 2, 0.4, 0], [0.5, 0.5, 0.5]);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    add(g, GEO.cyl(), glow('#c7bfff'), [Math.cos(a) * 0.28, 0.06, Math.sin(a) * 0.28], [0.2, 0, 0], [0.035, 0.2, 0.035]);
  }
  add(g, GEO.sphereLo(), glow('#ff8a5c', { transparent: true, opacity: 0.5 }), [0, 0.3, 0], [0, 0, 0], 0.16);
  add(g, GEO.sphereLo(), std(0xb4553a, { roughness: 0.9, flatShading: true }), [0, 0.02, 0], [0, 0, 0], [0.62, 0.24, 0.62]);
  g.userData.spin = g;
  return g;
}

/** 2040 — syringe with DNA. */
function geneVaccine() {
  const g = new THREE.Group();
  const glassBody = glass('#dff3ff', { opacity: 0.5 });
  const barrel = new THREE.Group();
  add(barrel, GEO.cyl(), glassBody, [0, 0, 0], [0, 0, 0], [0.24, 0.62, 0.24]);
  add(barrel, GEO.cyl(), glow('#7cffd9', { transparent: true, opacity: 0.7 }), [0, -0.12, 0], [0, 0, 0], [0.19, 0.28, 0.19]);
  const dna = new THREE.Group();
  for (let i = 0; i < 14; i++) {
    const t = i / 14;
    const a = t * Math.PI * 5;
    add(dna, GEO.sphereLo(), glow(i % 2 ? '#7fd1ff' : '#7cffd9'), [Math.cos(a) * 0.06, t * 0.3 - 0.15, Math.sin(a) * 0.06], [0, 0, 0], 0.03);
  }
  barrel.add(dna);
  add(barrel, GEO.cyl(), metal(0xc9d4e6), [0, 0.36, 0], [0, 0, 0], [0.07, 0.12, 0.07]);
  add(barrel, GEO.box(), metal(0xc9d4e6), [0, 0.47, 0], [0, 0, 0], [0.3, 0.04, 0.1]);
  add(barrel, GEO.cyl(), metal(0xd8e0ee), [0, -0.36, 0], [0, 0, 0], [0.02, 0.14, 0.02]);
  add(barrel, GEO.cone(), glow('#7cffd9'), [0, -0.46, 0], [Math.PI, 0, 0], [0.02, 0.1, 0.02]);
  barrel.position.y = 0.62;
  barrel.rotation.z = -0.5;
  barrel.rotation.y = 0.3;
  g.add(barrel);
  g.userData.spin = g;
  return g;
}

/** 2042 — translucent printed heart. */
function printedHeart() {
  const g = new THREE.Group();
  const heart = new THREE.Group();
  const mat = glass('#ff9ec7', { opacity: 0.55, roughness: 0.05 });
  const lobeGeo = new THREE.SphereGeometry(0.24, 14, 10);
  add(heart, lobeGeo, mat, [-0.13, 0.2, 0], [0, 0, 0.2], [1, 1, 0.8]);
  add(heart, lobeGeo, mat, [0.13, 0.2, 0], [0, 0, -0.2], [1, 1, 0.8]);
  add(heart, GEO.cone(), mat, [0, -0.08, 0], [Math.PI, 0, 0], [0.52, 0.5, 0.36]);
  add(heart, GEO.torusThin(), glow('#ff9ec7', { transparent: true, opacity: 0.9 }), [0, 0.12, 0.12], [0.2, 0, 0.4], [0.7, 0.7, 0.7]);
  heart.position.y = 0.62;
  g.add(heart);
  g.userData.heart = heart;
  g.userData.spin = null;
  add(g, GEO.cyl(), std(0x2a2240, { roughness: 0.6 }), [0, 0.03, 0], [0, 0, 0], [0.5, 0.05, 0.5]);
  return g;
}

/** 2044 — carbon capture tower sucking particles. */
function carbonTower() {
  const g = new THREE.Group();
  const white = std(0xe8eef6, { roughness: 0.4 });
  add(g, GEO.cyl(), white, [0, 0.55, 0], [0, 0, 0], [0.18, 1.0, 0.18]);
  add(g, GEO.cyl(), std(0x2a3350), [0, 1.08, 0], [0, 0, 0], [0.3, 0.14, 0.3]);
  add(g, GEO.torus(), glow('#7fd1ff'), [0, 1.18, 0], [Math.PI / 2, 0, 0], [0.5, 0.5, 0.5]);
  const fan = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const blade = add(fan, GEO.box(), std(0x9fb4d6), [0, 0, 0], [0, 0, (i / 4) * Math.PI]);
    blade.scale.set(0.03, 0.2, 0.01);
    blade.position.set(Math.sin((i / 4) * Math.PI) * 0.1, Math.cos((i / 4) * Math.PI) * 0.1, 0);
  }
  fan.position.set(0, 1.2, 0);
  fan.rotation.x = -Math.PI / 2;
  g.add(fan);
  g.userData.fan = fan;
  const count = 26;
  const inst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.02, 5, 4), new THREE.MeshBasicMaterial({ color: 0x8b98c2 }), count);
  const dummy = new THREE.Object3D();
  const seeds: Array<{ a: number; r: number; y: number; s: number }> = [];
  for (let i = 0; i < count; i++) {
    seeds.push({ a: Math.random() * Math.PI * 2, r: 0.5 + Math.random() * 0.5, y: 0.3 + Math.random(), s: 0.5 + Math.random() });
    dummy.position.set(Math.cos(seeds[i]!.a) * seeds[i]!.r, seeds[i]!.y, Math.sin(seeds[i]!.a) * seeds[i]!.r);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  }
  g.add(inst);
  g.userData.co2 = { inst, seeds, dummy };
  g.userData.spin = null;
  return g;
}

/** 2046 — tokamak torus with plasma shader. */
function tokamak() {
  const g = new THREE.Group();
  const frame = new THREE.Group();
  add(frame, GEO.torus(), metal(0x8a93a8, { roughness: 0.3 }), [0, 0, 0], [Math.PI / 2, 0, 0], [1.05, 1.05, 1.05]);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    add(frame, GEO.box(), std(0x2a3350), [Math.cos(a) * 0.52, 0, Math.sin(a) * 0.52], [0, -a, 0], [0.05, 0.4, 0.08]);
  }
  frame.position.y = 0.65;
  frame.rotation.x = 0.36;
  g.add(frame);

  const plasmaMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uTime: { value: 0 }, uColorA: { value: new THREE.Color('#ffd65a') }, uColorB: { value: new THREE.Color('#ff7b6b') } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormal;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      varying vec2 vUv;
      varying vec3 vNormal;
      void main() {
        float flow = sin(vUv.x * 26.0 + uTime * 5.0) * 0.5 + 0.5;
        float flow2 = sin(vUv.x * 13.0 - uTime * 3.0 + vUv.y * 4.0) * 0.5 + 0.5;
        vec3 col = mix(uColorA, uColorB, flow * 0.6 + flow2 * 0.4);
        float rim = pow(1.0 - abs(vNormal.z), 1.4);
        gl_FragColor = vec4(col * (0.8 + rim * 0.8), 0.85 * (0.6 + flow * 0.4));
      }
    `,
  });
  const plasma = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.12, 12, 48), plasmaMat);
  plasma.position.y = 0.65;
  plasma.rotation.x = Math.PI / 2 + 0.36;
  g.add(plasma);
  g.userData.plasma = plasma;
  g.userData.spin = frame;
  g.userData.spinAxis = 'y';
  return g;
}

/* ------------------------------------------------------------------ */

export const EXHIBIT_FACTORIES: Record<string, () => THREE.Group> = {
  'era1-2006': networkWeaver,
  'era1-2007': iphone,
  'era1-2008': roadster,
  'era1-2012': curiosity,
  'era1-2015': falcon,
  'era2-2020': helix,
  'era2-2021-webb': webb,
  'era2-2022': neuralOrb,
  'era2-2023': greenGrid,
  'era3-2038': marsShip,
  'era3-2040': geneVaccine,
  'era3-2042': printedHeart,
  'era3-2044': carbonTower,
  'era3-2046': tokamak,
};

export function createExhibit(key: string): THREE.Group {
  const factory = EXHIBIT_FACTORIES[key];
  if (!factory) {
    const g = new THREE.Group();
    add(g, GEO.icosa(), glow('#7fd1ff', { wireframe: true }), [0, 0.6, 0], [0, 0, 0], 0.5);
    return g;
  }
  const group = factory();
  group.userData.exhibitKey = key;
  group.userData.t = 0;
  return group;
}

/** Animate an exhibit (slow rotation / special motions). */
export function animateExhibit(exhibit: THREE.Group, dt: number, t: number): void {
  exhibit.userData.t = (exhibit.userData.t as number) + dt;
  const spin = exhibit.userData.spin as THREE.Object3D | null;
  if (spin) {
    if (spin === exhibit) {
      exhibit.rotation.y += dt * 0.35;
    } else if (exhibit.userData.spinAxis === 'y') {
      spin.rotation.y += dt * 14;
    } else {
      spin.rotation.y += dt * 0.5;
    }
  }
  const rings = exhibit.userData.rings as THREE.Object3D[] | undefined;
  if (rings) {
    rings[0]!.rotation.z += dt * 0.8;
    rings[1]!.rotation.x += dt * 0.6;
  }
  const rotor = exhibit.userData.rotor as THREE.Object3D | undefined;
  if (rotor) rotor.rotation.z += dt * 3.2;
  const fan = exhibit.userData.fan as THREE.Object3D | undefined;
  if (fan) fan.rotation.z += dt * 6;
  const heart = exhibit.userData.heart as THREE.Object3D | undefined;
  if (heart) heart.scale.setScalar(0.9 + Math.sin(t * 5.4) * 0.06);
  const plasma = exhibit.userData.plasma as THREE.Mesh | undefined;
  if (plasma) (plasma.material as THREE.ShaderMaterial).uniforms.uTime!.value = t;
  const co2 = exhibit.userData.co2 as { inst: THREE.InstancedMesh; seeds: Array<{ a: number; r: number; y: number; s: number }>; dummy: THREE.Object3D } | undefined;
  if (co2) {
    for (let i = 0; i < co2.seeds.length; i++) {
      const s = co2.seeds[i]!;
      s.a += dt * 0.7 * s.s;
      const r = Math.max(0.12, s.r - ((t * 0.22 * s.s) % 1) * 0.8);
      co2.dummy.position.set(Math.cos(s.a) * r, s.y + Math.sin(t * 2 + i) * 0.03, Math.sin(s.a) * r);
      co2.dummy.scale.setScalar(0.6 + (1 - r) * 0.8);
      co2.dummy.updateMatrix();
      co2.inst.setMatrixAt(i, co2.dummy.matrix);
    }
    co2.inst.instanceMatrix.needsUpdate = true;
  }
}
