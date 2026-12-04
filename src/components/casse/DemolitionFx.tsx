import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

export interface FxPoint {
  x: number;
  y: number;
}

export interface BurstOptions {
  color: string;
  /** 1 = normal, 2 = RPG-scale. */
  power?: number;
  reduced?: boolean;
  /** Adds flames and embers on top of the sparks. */
  fire?: boolean;
}

export interface DemolitionFxHandle {
  burst: (x: number, y: number, options: BurstOptions) => void;
  ring: (x: number, y: number, color: string, radius: number, reduced?: boolean) => void;
  floatText: (x: number, y: number, text: string, color: string) => void;
  rocket: (
    from: FxPoint,
    to: FxPoint,
    color: string,
    onArrive: () => void,
    reduced?: boolean,
  ) => void;
  ignite: (x: number, y: number, color: string, power?: number, reduced?: boolean) => void;
  clear: () => void;
}

type ParticleKind = 'spark' | 'debris' | 'smoke' | 'ring' | 'text' | 'flame';

interface Particle {
  kind: ParticleKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  color: string;
  rot: number;
  vr: number;
  gravity: number;
  text?: string;
  radius?: number;
}

interface Rocket {
  from: FxPoint;
  to: FxPoint;
  color: string;
  started: number;
  duration: number;
  onArrive: () => void;
  smokeAt: number;
}

const TAU = Math.PI * 2;

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * The canvas layer above the fake website: sparks, debris, smoke, shockwaves
 * and the RPG projectile. It only animates while something is alive, so an
 * idle arena costs nothing.
 */
export const DemolitionFx = forwardRef<DemolitionFxHandle>(function DemolitionFx(_props, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particles = useRef<Particle[]>([]);
  const rockets = useRef<Rocket[]>([]);
  const size = useRef({ w: 1, h: 1 });
  const running = useRef(false);
  const raf = useRef(0);
  const last = useRef(0);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    ctxRef.current = canvas.getContext('2d');

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(1, Math.round(parent.clientWidth));
      const h = Math.max(1, Math.round(parent.clientHeight));
      size.current = { w, h };
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const observer = new ResizeObserver(resize);
    if (canvas.parentElement) observer.observe(canvas.parentElement);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      cancelAnimationFrame(raf.current);
      running.current = false;
    };
  }, []);

  const draw = (now: number, dt: number) => {
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    if (!canvas || !ctx) return;
    const { w, h } = size.current;
    ctx.clearRect(0, 0, w, h);

    // Rockets first, so their smoke sits under the explosion.
    for (let i = rockets.current.length - 1; i >= 0; i -= 1) {
      const rocket = rockets.current[i]!;
      const raw = (now - rocket.started) / rocket.duration;
      const t = Math.min(1, Math.max(0, raw));
      const eased = easeOutCubic(t);
      const x = rocket.from.x + (rocket.to.x - rocket.from.x) * eased;
      const y = rocket.from.y + (rocket.to.y - rocket.from.y) * eased;
      const angle = Math.atan2(rocket.to.y - rocket.from.y, rocket.to.x - rocket.from.x);

      if (!rocket.smokeAt || now - rocket.smokeAt > 22) {
        rocket.smokeAt = now;
        particles.current.push({
          kind: 'smoke',
          x: x - Math.cos(angle) * 8,
          y: y - Math.sin(angle) * 8,
          vx: (Math.random() - 0.5) * 26,
          vy: (Math.random() - 0.5) * 26 - 8,
          life: 0.55,
          max: 0.55,
          size: 5,
          color: 'rgba(255, 228, 190, 0.5)',
          rot: 0,
          vr: 0,
          gravity: -10,
        });
      }

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.shadowColor = rocket.color;
      ctx.shadowBlur = 18;
      ctx.fillStyle = rocket.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, 11, 4.5, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#fff4d6';
      ctx.beginPath();
      ctx.arc(7, 0, 2.5, 0, TAU);
      ctx.fill();
      ctx.restore();

      if (raw >= 1) {
        rockets.current.splice(i, 1);
        rocket.onArrive();
      }
    }

    for (let i = particles.current.length - 1; i >= 0; i -= 1) {
      const p = particles.current[i]!;
      p.life -= dt;
      if (p.life <= 0) {
        particles.current.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;

      const alpha = Math.max(0, Math.min(1, p.life / p.max));

      if (p.kind === 'spark') {
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = Math.max(1, p.size * 0.35);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.02, p.y - p.vy * 0.02);
        ctx.stroke();
      } else if (p.kind === 'debris') {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      } else if (p.kind === 'smoke') {
        ctx.globalAlpha = alpha * 0.35;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1.6 - alpha), 0, TAU);
        ctx.fill();
      } else if (p.kind === 'ring') {
        const life = 1 - alpha;
        const radius = (p.radius ?? 60) * easeOutCubic(life);
        ctx.globalAlpha = alpha * 0.8;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = Math.max(1, 4 * alpha);
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, TAU);
        ctx.stroke();
      } else if (p.kind === 'text') {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.font = '700 16px "Manrope", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(p.text ?? '', p.x, p.y);
      } else if (p.kind === 'flame') {
        const radius = p.size * (0.55 + (1 - alpha) * 1.05);
        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius);
        gradient.addColorStop(0, `rgba(255, 247, 210, ${Math.min(1, alpha * 1.1)})`);
        gradient.addColorStop(0.35, p.color);
        gradient.addColorStop(1, 'rgba(120, 20, 0, 0)');
        ctx.globalAlpha = 1;
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, TAU);
        ctx.fill();
      }
    }

    ctx.globalAlpha = 1;

    if (particles.current.length > 0 || rockets.current.length > 0) {
      raf.current = requestAnimationFrame(step);
    } else {
      running.current = false;
      ctx.clearRect(0, 0, w, h);
    }
  };

  const step = (now: number) => {
    const dt = Math.min(0.05, Math.max(0, (now - last.current) / 1000));
    last.current = now;
    draw(now, dt);
  };

  const ensureLoop = () => {
    if (running.current) return;
    running.current = true;
    last.current = performance.now();
    raf.current = requestAnimationFrame(step);
  };

  const addFlames = (x: number, y: number, color: string, power: number, reduced: boolean) => {
    const flames = reduced ? 3 : Math.round(6 + 10 * power);
    for (let i = 0; i < flames; i += 1) {
      const spread = 10 + power * 14;
      particles.current.push({
        kind: 'flame',
        x: x + (Math.random() - 0.5) * spread,
        y: y + (Math.random() - 0.5) * spread * 0.6,
        vx: (Math.random() - 0.5) * 44,
        vy: -42 - Math.random() * 88 * Math.sqrt(power),
        life: 0.45 + Math.random() * 0.5,
        max: 0.95,
        size: (8 + Math.random() * 12) * Math.sqrt(power),
        color: i % 2 ? 'rgba(255, 179, 71, 0.82)' : 'rgba(255, 90, 40, 0.86)',
        rot: 0,
        vr: 0,
        gravity: -30,
      });
    }
    const embers = reduced ? 0 : Math.round(4 + 6 * power);
    for (let i = 0; i < embers; i += 1) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
      const speed = 70 + Math.random() * 170;
      particles.current.push({
        kind: 'spark',
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.4 + Math.random() * 0.45,
        max: 0.85,
        size: 1.6 + Math.random() * 2,
        color: i % 3 === 0 ? '#fff1b8' : color,
        rot: 0,
        vr: 0,
        gravity: 210,
      });
    }
    ensureLoop();
  };

  useImperativeHandle(
    ref,
    () => ({
      burst(x, y, { color, power = 1, reduced = false, fire = false }) {
        const sparks = reduced ? 7 : Math.round(18 * power);
        const debris = reduced ? 0 : Math.round(9 * power);
        const smoke = reduced ? 2 : Math.round(5 * power);
        for (let i = 0; i < sparks; i += 1) {
          const angle = Math.random() * TAU;
          const speed = (70 + Math.random() * 240) * Math.sqrt(power);
          particles.current.push({
            kind: 'spark',
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 0.28 + Math.random() * 0.35,
            max: 0.63,
            size: 2 + Math.random() * 2.4,
            color,
            rot: 0,
            vr: 0,
            gravity: 220,
          });
        }
        for (let i = 0; i < debris; i += 1) {
          const angle = Math.random() * TAU;
          const speed = 60 + Math.random() * 180;
          particles.current.push({
            kind: 'debris',
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 60,
            life: 0.5 + Math.random() * 0.5,
            max: 1,
            size: 4 + Math.random() * 7,
            color: i % 2 ? 'rgba(244, 239, 228, 0.8)' : 'rgba(32, 38, 52, 0.75)',
            rot: Math.random() * TAU,
            vr: (Math.random() - 0.5) * 12,
            gravity: 420,
          });
        }
        for (let i = 0; i < smoke; i += 1) {
          particles.current.push({
            kind: 'smoke',
            x: x + (Math.random() - 0.5) * 18,
            y: y + (Math.random() - 0.5) * 18,
            vx: (Math.random() - 0.5) * 34,
            vy: -12 - Math.random() * 26,
            life: 0.6 + Math.random() * 0.5,
            max: 1.1,
            size: 8 + Math.random() * 12 * power,
            color: 'rgba(210, 198, 178, 0.6)',
            rot: 0,
            vr: 0,
            gravity: -18,
          });
        }
        if (fire) addFlames(x, y, color, power, reduced);
        ensureLoop();
      },
      ring(x, y, color, radius, reduced = false) {
        particles.current.push({
          kind: 'ring',
          x,
          y,
          vx: 0,
          vy: 0,
          life: 0.42,
          max: 0.42,
          size: 1,
          color,
          rot: 0,
          vr: 0,
          gravity: 0,
          radius: reduced ? radius * 0.7 : radius,
        });
        ensureLoop();
      },
      floatText(x, y, text, color) {
        particles.current.push({
          kind: 'text',
          x,
          y,
          vx: 0,
          vy: -54,
          life: 0.9,
          max: 0.9,
          size: 16,
          color,
          rot: 0,
          vr: 0,
          gravity: 0,
          text,
        });
        ensureLoop();
      },
      rocket(from, to, color, onArrive, reduced = false) {
        const distance = Math.hypot(to.x - from.x, to.y - from.y);
        rockets.current.push({
          from,
          to,
          color,
          started: performance.now(),
          duration: reduced ? Math.min(160, 90 + distance * 0.1) : Math.min(720, 210 + distance * 0.42),
          onArrive,
          smokeAt: 0,
        });
        ensureLoop();
      },
      ignite(x, y, color, power = 1, reduced = false) {
        addFlames(x, y, color, power, reduced);
      },
      clear() {
        particles.current = [];
        rockets.current = [];
        cancelAnimationFrame(raf.current);
        running.current = false;
        const canvas = canvasRef.current;
        const ctx = ctxRef.current;
        if (canvas && ctx) {
          const { w, h } = size.current;
          ctx.clearRect(0, 0, w, h);
        }
      },
    }),
    [],
  );

  return <canvas ref={canvasRef} className="casse-fx" aria-hidden="true" />;
});
