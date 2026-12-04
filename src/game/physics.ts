// Part 05 §6.3 — collision helpers. Pure geometry, no React, no canvas.

import type { Ball } from './types';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

export function circleOverlapsRect(ball: Ball, rect: Rect): boolean {
  const cx = clamp(ball.x, rect.x, rect.x + rect.w);
  const cy = clamp(ball.y, rect.y, rect.y + rect.h);
  const dx = ball.x - cx;
  const dy = ball.y - cy;
  return dx * dx + dy * dy <= ball.r * ball.r;
}

/**
 * Axis of least penetration between a circle and an AABB.
 * The caller reflects on that axis and pushes the ball out, which avoids
 * tunnelling at our substep size and keeps bounces predictable.
 */
export function collisionAxis(ball: Ball, rect: Rect): 'x' | 'y' | null {
  const dx = ball.x - clamp(ball.x, rect.x, rect.x + rect.w);
  const dy = ball.y - clamp(ball.y, rect.y, rect.y + rect.h);
  if (dx * dx + dy * dy > ball.r * ball.r) return null;

  const overlapX =
    Math.min(ball.x + ball.r, rect.x + rect.w) - Math.max(ball.x - ball.r, rect.x);
  const overlapY =
    Math.min(ball.y + ball.r, rect.y + rect.h) - Math.max(ball.y - ball.r, rect.y);
  return overlapX < overlapY ? 'x' : 'y';
}

/**
 * Reflect the ball off the paddle. The bounce angle follows the hit position
 * so the player can aim: centre = straight up, edge = up to 60°.
 * Returns false when the ball is not on the paddle.
 */
export function bounceOffPaddle(ball: Ball, paddle: Rect, maxAngle = Math.PI / 3): boolean {
  if (ball.vy <= 0 || !circleOverlapsRect(ball, paddle)) return false;

  const speed = Math.hypot(ball.vx, ball.vy);
  const centre = paddle.x + paddle.w / 2;
  const t = clamp((ball.x - centre) / (paddle.w / 2), -1, 1);
  const angle = t * maxAngle;
  ball.x = clamp(ball.x, paddle.x + ball.r, paddle.x + paddle.w - ball.r);
  ball.y = paddle.y - ball.r - 0.01;
  ball.vx = Math.sin(angle) * speed;
  ball.vy = -Math.cos(angle) * speed;
  return true;
}

/** Normalise a velocity to a target speed, keeping its direction. */
export function setSpeed(ball: Ball, speed: number): void {
  const len = Math.hypot(ball.vx, ball.vy) || 1;
  ball.vx = (ball.vx / len) * speed;
  ball.vy = (ball.vy / len) * speed;
}
