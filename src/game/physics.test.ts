import { describe, expect, it } from 'vitest';
import { bounceOffPaddle, circleOverlapsRect, clamp, collisionAxis, setSpeed } from './physics';
import type { Ball } from './types';

function ball(over: Partial<Ball> = {}): Ball {
  return { x: 0, y: 0, vx: 0, vy: 0, r: 8, pierce: false, curve: 0, ...over };
}

describe('physics', () => {
  it('clamp keeps a value between its bounds', () => {
    expect(clamp(-5, 0, 10)).toBe(0);
    expect(clamp(15, 0, 10)).toBe(10);
    expect(clamp(5, 0, 10)).toBe(5);
  });

  it('circleOverlapsRect detects overlap and gaps', () => {
    const rect = { x: 100, y: 100, w: 50, h: 20 };
    expect(circleOverlapsRect(ball({ x: 125, y: 110 }), rect)).toBe(true);
    expect(circleOverlapsRect(ball({ x: 200, y: 110 }), rect)).toBe(false);
    expect(circleOverlapsRect(ball({ x: 96, y: 110, r: 8 }), rect)).toBe(true);
    expect(circleOverlapsRect(ball({ x: 90, y: 110, r: 8 }), rect)).toBe(false);
  });

  it('collisionAxis picks the axis of least penetration', () => {
    const rect = { x: 100, y: 100, w: 60, h: 20 };
    // shallow vertical overlap → reflect on y
    expect(collisionAxis(ball({ x: 130, y: 98 }), rect)).toBe('y');
    // shallow horizontal overlap → reflect on x
    expect(collisionAxis(ball({ x: 98, y: 110 }), rect)).toBe('x');
    // no overlap at all
    expect(collisionAxis(ball({ x: 300, y: 300 }), rect)).toBeNull();
  });

  it('bounceOffPaddle ignores a ball moving up or off the paddle', () => {
    const paddle = { x: 400, y: 500, w: 150, h: 12 };
    expect(bounceOffPaddle(ball({ x: 475, y: 490, vy: -200 }), paddle)).toBe(false);
    expect(bounceOffPaddle(ball({ x: 100, y: 490, vy: 200 }), paddle)).toBe(false);
  });

  it('bounceOffPaddle reflects up and keeps the speed', () => {
    const paddle = { x: 400, y: 500, w: 150, h: 12 };
    const b = ball({ x: 475, y: 494, vx: 40, vy: 300 });
    expect(bounceOffPaddle(b, paddle)).toBe(true);
    expect(b.vy).toBeLessThan(0);
    expect(b.y).toBeLessThan(paddle.y);
    expect(Math.hypot(b.vx, b.vy)).toBeCloseTo(Math.hypot(40, 300), 4);
  });

  it('bounceOffPaddle aims: centre goes straight, edge goes sideways', () => {
    const paddle = { x: 400, y: 500, w: 200, h: 12 };
    const centre = ball({ x: 500, y: 494, vy: 300 });
    bounceOffPaddle(centre, paddle);
    expect(Math.abs(centre.vx)).toBeLessThan(1e-6);

    const edge = ball({ x: 405, y: 494, vy: 300 });
    bounceOffPaddle(edge, paddle);
    expect(edge.vx).toBeLessThan(0);
  });

  it('setSpeed normalises the velocity without changing direction', () => {
    const b = ball({ vx: 3, vy: 4 });
    setSpeed(b, 100);
    expect(Math.hypot(b.vx, b.vy)).toBeCloseTo(100, 6);
    expect(b.vx).toBeCloseTo(60, 6);
    expect(b.vy).toBeCloseTo(80, 6);
  });
});
