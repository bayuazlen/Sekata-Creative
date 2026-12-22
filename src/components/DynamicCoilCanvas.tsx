import { useEffect, useRef } from 'react';

interface DynamicCoilCanvasProps {
  className?: string;
}

/**
 * Real-time 60fps procedural 3D ribbed coiled arc rendered on HTML5 Canvas.
 * Matches the dreamy shallow-depth-of-field Navy (#082E62) + Cobalt (#1556A8)
 * + Lime Chartreuse (#A8CC3E / #D5EF87) coiled sculpture behind the frosted cards,
 * with undulating wave motion, travelling specular highlights, and cursor sway.
 */
export function DynamicCoilCanvas({ className = '' }: DynamicCoilCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let rafId = 0;
    let isVisible = true;
    let targetPX = 0.5;
    let targetPY = 0.5;
    let smoothPX = 0.5;
    let smoothPY = 0.5;
    let lastTime = 0;

    const drawCoil = (timeMs: number) => {
      if (width <= 0 || height <= 0) return;

      const t = prefersReduced ? 0.6 : timeMs * 0.001;
      smoothPX += (targetPX - smoothPX) * 0.045;
      smoothPY += (targetPY - smoothPY) * 0.045;

      ctx.clearRect(0, 0, width, height);

      const mouseLift = (smoothPY - 0.5) * 44;
      const mouseShift = (smoothPX - 0.5) * 0.7;

      // Sweeping S-curve aligned squarely beneath the 3 staggered frosted cards
      const baseY = height * 0.54 + mouseLift * 0.45;
      const ampA = Math.min(height * 0.25, 165);
      const radiusBase = Math.min(Math.max(width * 0.068, 60), 104);
      const numRings = Math.max(64, Math.min(104, Math.floor(width / 15)));

      const getPoint = (u: number) => {
        const x = -width * 0.05 + u * width * 1.1;
        const y =
          baseY +
          Math.sin(u * Math.PI * 2.1 + t * 0.75 + mouseShift * 0.65) * ampA +
          Math.cos(u * Math.PI * 3.05 - t * 0.48) * (ampA * 0.16);
        return { x, y };
      };

      // Soft ambient ground shadow underneath the coil
      ctx.save();
      ctx.filter = 'blur(24px)';
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const p = getPoint(i / 40);
        if (i === 0) ctx.moveTo(p.x, p.y + radiusBase * 0.78);
        else ctx.lineTo(p.x, p.y + radiusBase * 0.78);
      }
      ctx.strokeStyle = 'rgba(4, 24, 52, 0.22)';
      ctx.lineWidth = radiusBase * 1.2;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();

      // Render sculpted 3D glossy accordion rings left → right
      for (let i = 0; i < numRings; i++) {
        const u = i / (numRings - 1);
        const p = getPoint(u);
        const pNext = getPoint(Math.min(1, u + 0.008));
        const angle = Math.atan2(pNext.y - p.y, pNext.x - p.x);

        // Gentle breathing wave pulsing along the coil
        const pulse = 1 + 0.09 * Math.sin(u * 10.5 - t * 1.7);
        const rY = radiusBase * pulse;
        const rX = rY * 0.42;

        // Travelling lime-chartreuse rim sheen moving visibly across the rings
        const sinVal = Math.max(
          0,
          0.5 + 0.5 * Math.sin(u * 8.2 - t * 1.5 + mouseShift * 1.1),
        );
        const limeGlow = Math.pow(sinVal, 2.0);

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(angle);

        // High-contrast 3D ring body gradient matching Sekata Navy + Cobalt + Lime
        const g = ctx.createLinearGradient(-rX * 0.45, -rY, rX * 0.45, rY);
        const k = Math.max(0, Math.min(1, (limeGlow - 0.35) / 0.65));
        if (k > 0) {
          g.addColorStop(
            0,
            `rgba(${Math.round(52 + 122 * k)}, ${Math.round(118 + 94 * k)}, ${Math.round(145 - 82 * k)}, 0.98)`,
          );
          g.addColorStop(
            0.22,
            `rgba(${Math.round(18 + 60 * k)}, ${Math.round(80 + 78 * k)}, ${Math.round(156 - 68 * k)}, 0.99)`,
          );
          g.addColorStop(0.52, '#082E62');
          g.addColorStop(0.84, '#041A3B');
          g.addColorStop(1, '#021024');
        } else {
          g.addColorStop(0, '#3074C6');
          g.addColorStop(0.24, '#0F468E');
          g.addColorStop(0.54, '#082E62');
          g.addColorStop(0.84, '#041A3B');
          g.addColorStop(1, '#021024');
        }

        ctx.beginPath();
        ctx.ellipse(0, 0, rX, rY, 0, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();

        // Crisp dark groove separator between adjacent ribs so the accordion silhouette pops
        ctx.beginPath();
        ctx.ellipse(0, 0, rX, rY, 0, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(2, 16, 36, 0.38)';
        ctx.lineWidth = Math.max(1.5, rX * 0.06);
        ctx.stroke();

        // Glossy specular ridge highlight on top-left face
        ctx.beginPath();
        ctx.ellipse(
          -rX * 0.16,
          -rY * 0.08,
          rX * 0.72,
          rY * 0.88,
          0,
          Math.PI * 1.12,
          Math.PI * 1.9,
        );
        ctx.strokeStyle =
          k > 0
            ? `rgba(213, 239, 135, ${(0.34 + k * 0.56).toFixed(2)})`
            : 'rgba(130, 186, 248, 0.36)';
        ctx.lineWidth = Math.max(2.5, rX * 0.13);
        ctx.stroke();

        ctx.restore();
      }
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawCoil(lastTime);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      targetPX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      targetPY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    };

    resize();
    // Draw immediately on mount regardless of initial IntersectionObserver state
    drawCoil(0);

    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) drawCoil(lastTime);
      },
      { threshold: 0.01 },
    );
    io.observe(canvas);

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const render = (time: number) => {
      lastTime = time;
      if (isVisible) {
        drawCoil(time);
      }
      if (!prefersReduced) {
        rafId = requestAnimationFrame(render);
      }
    };

    if (!prefersReduced) {
      rafId = requestAnimationFrame(render);
    }

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block h-full w-full ${className}`}
    />
  );
}
