import { useEffect, useRef } from 'react';
import { BOARD } from '../../game/levels';
import { launch, render, snapshot, step, togglePause } from '../../game/engine';
import type { GameEvent, GameState, Input } from '../../game/types';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: string;
  size: number;
}

interface Props {
  game: GameState;
  reducedMotion: boolean;
  /** Called when the game state changes in a way the HUD should re-read. */
  onChange: () => void;
}

const FIXED = 1 / 120;

/**
 * Single canvas + RAF loop (Part 05 §8). The engine stays pure; this file owns
 * the browser APIs: sizing, input, particles and the requestAnimationFrame.
 */
export function GameCanvas({ game, reducedMotion, onChange }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef<Input>({ pointerX: null, left: false, right: false });
  const particlesRef = useRef<Particle[]>([]);
  const reducedRef = useRef(reducedMotion);
  const changeRef = useRef(onChange);

  reducedRef.current = reducedMotion;
  changeRef.current = onChange;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, reducedRef.current ? 1.5 : 2);
    canvas.width = BOARD.width * dpr;
    canvas.height = BOARD.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let raf = 0;
    let last = performance.now();
    let acc = 0;
    let lastSnapshot = 0;
    let lastStatus = game.status;

    const spawn = (events: GameEvent[]) => {
      const particles = particlesRef.current;
      const cap = reducedRef.current ? 20 : 120;
      for (const e of events) {
        if (e.type !== 'break' && e.type !== 'brick' && e.type !== 'paddle' && e.type !== 'power' && e.type !== 'lose') continue;
        const count = e.type === 'break' ? 8 : e.type === 'power' ? 10 : e.type === 'lose' ? 12 : 3;
        for (let i = 0; i < count && particles.length < cap; i++) {
          const a = Math.random() * Math.PI * 2;
          const speed = 40 + Math.random() * 120;
          particles.push({
            x: e.x,
            y: e.y,
            vx: Math.cos(a) * speed,
            vy: Math.sin(a) * speed - 30,
            life: 0.35 + Math.random() * 0.45,
            max: 0.8,
            color: e.color ?? '#9af2e9',
            size: 1.4 + Math.random() * 2.2,
          });
        }
      }
      if (events.length) game.events.length = 0;
    };

    const drawParticles = (dt: number) => {
      const particles = particlesRef.current;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]!;
        p.life -= dt;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 220 * dt;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / p.max);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;

      if (game.status === 'playing') {
        acc += dt;
        let guard = 0;
        while (acc >= FIXED && guard < 8) {
          step(game, inputRef.current, FIXED);
          acc -= FIXED;
          guard += 1;
        }
      } else {
        acc = 0;
      }

      render(ctx, game, { reducedMotion: reducedRef.current, time: now / 1000 });
      spawn(game.events);
      drawParticles(dt);

      if (game.status !== lastStatus) {
        lastStatus = game.status;
        changeRef.current();
      }
      if (now - lastSnapshot > 250) {
        lastSnapshot = now;
        // keep React informed at most four times a second
        const s = snapshot(game);
        if (s.status !== lastStatus) lastStatus = s.status;
        changeRef.current();
      }

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    /* ----------------------------- input ----------------------------- */
    const logicalX = (clientX: number) => {
      const rect = canvas.getBoundingClientRect();
      return ((clientX - rect.left) / rect.width) * BOARD.width;
    };

    const onPointerMove = (e: PointerEvent) => {
      inputRef.current.pointerX = logicalX(e.clientX);
    };
    const onPointerLeave = () => {
      inputRef.current.pointerX = null;
    };
    const onPointerDown = (e: PointerEvent) => {
      e.preventDefault();
      inputRef.current.pointerX = logicalX(e.clientX);
      if (game.status === 'serving') {
        launch(game);
        changeRef.current();
      }
      canvas.focus();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key;
      if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
        inputRef.current.left = true;
        e.preventDefault();
      } else if (key === 'ArrowRight' || key === 'd' || key === 'D') {
        inputRef.current.right = true;
        e.preventDefault();
      } else if (key === ' ' || key === 'Spacebar') {
        e.preventDefault();
        if (game.status === 'serving') launch(game);
        else togglePause(game);
        changeRef.current();
      } else if (key === 'p' || key === 'P') {
        e.preventDefault();
        togglePause(game);
        changeRef.current();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      const key = e.key;
      if (key === 'ArrowLeft' || key === 'a' || key === 'A') inputRef.current.left = false;
      if (key === 'ArrowRight' || key === 'd' || key === 'D') inputRef.current.right = false;
    };

    const onVisibility = () => {
      if (document.hidden && game.status === 'playing') {
        game.status = 'paused';
        changeRef.current();
      }
    };

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [game]);

  return (
    <canvas
      ref={canvasRef}
      className="casse-canvas"
      tabIndex={0}
      data-autofocus
      aria-hidden="true"
      style={{ aspectRatio: `${BOARD.width} / ${BOARD.height}` }}
    />
  );
}
