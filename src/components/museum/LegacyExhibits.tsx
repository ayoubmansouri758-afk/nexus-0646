import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createPedestal } from '../../three/legacyPedestal';
import { createExhibit, animateExhibit } from '../../three/legacyExhibits';

/**
 * The exhibits adapted from the `souvenirs-du-futur` three.js workspace.
 * Pedestals line the corridor in chronological order; each carries a procedural
 * low-poly artifact. The models are built once (useMemo) and only animated when
 * motion is allowed.
 */

const SEQUENCE = [
  'era1-2006',
  'era1-2007',
  'era1-2008',
  'era1-2012',
  'era1-2015',
  'era2-2020',
  'era2-2021-webb',
  'era2-2022',
  'era2-2023',
  'era3-2038',
  'era3-2040',
  'era3-2042',
  'era3-2044',
  'era3-2046',
];

interface Item {
  group: THREE.Group;
  exhibit: THREE.Group;
}

interface Props {
  quality: 'high' | 'medium' | 'low';
  reducedMotion: boolean;
  light: boolean;
}

export function LegacyExhibits({ quality, reducedMotion, light }: Props) {
  const items = useMemo<Item[]>(() => {
    const count: number = quality === 'high' ? 10 : quality === 'medium' ? 6 : 4;
    const color = light ? '#9a7437' : '#7fd1ff';
    const list: Item[] = [];
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0 : i / (count - 1);
      const key = SEQUENCE[Math.round(t * (SEQUENCE.length - 1))]!;
      const group = new THREE.Group();
      group.add(createPedestal({ color }));
      const exhibit = createExhibit(key);
      exhibit.position.y = 1.02;
      exhibit.scale.setScalar(0.9);
      group.add(exhibit);
      list.push({ group, exhibit });
    }
    return list;
  }, [quality, light]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    for (const { exhibit } of items) animateExhibit(exhibit, delta, t);
  });

  return (
    <group>
      {items.map((it, i) => {
        const t = items.length === 1 ? 0 : i / (items.length - 1);
        const z = -2 - t * 44;
        const x = i % 2 === 0 ? -2.4 : 2.4;
        return <primitive key={i} object={it.group} position={[x, 0, z]} />;
      })}
    </group>
  );
}
