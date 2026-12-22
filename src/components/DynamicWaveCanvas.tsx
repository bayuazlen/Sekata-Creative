import { useEffect, useRef } from 'react';

interface DynamicWaveCanvasProps {
  className?: string;
}

/**
 * Lightweight 60fps procedural silk light-wave canvas styled in exact Sekata Creative
 * Deep Navy (#082E62), Cobalt (#1D6BD8), and Lime Chartreuse (#A8CC3E / #D5EF87).
 * Reacts subtly to pointer movement and pauses automatically when off-screen.
 */
export function DynamicWaveCanvas({ className = '' }: DynamicWaveCanvasProps) {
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
    let pointerX = 0.5;
    let pointerY = 0.5;
    let smoothPX = 0.5;
    let smoothPY = 0.5;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      if (nx >= -0.1 && nx <= 1.1 && ny >= -0.1 && ny <= 1.1) {
        pointerX = nx;
        pointerY = ny;
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 },
    );
    io.observe(canvas);

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    // Layered silk wave ribbons
    const ribbons = [
      {
        amp: 78,
        freq: 0.0021,
        speed: 0.00055,
        phase: 0.2,
        yRatio: 0.56,
        thickness: 118,
        strokeColor: 'rgba(168, 204, 62, 0.26)',
        edgeColor: 'rgba(213, 239, 135, 0.52)',
      },
      {
        amp: 94,
        freq: 0.0017,
        speed: -0.00042,
        phase: 2.1,
        yRatio: 0.48,
        thickness: 132,
        strokeColor: 'rgba(29, 107, 216, 0.24)',
        edgeColor: 'rgba(116, 179, 255, 0.34)',
      },
      {
        amp: 64,
        freq: 0.0026,
        speed: 0.00072,
        phase: 4.0,
        yRatio: 0.62,
        thickness: 86,
        strokeColor: 'rgba(168, 204, 62, 0.20)',
        edgeColor: 'rgba(226, 249, 160, 0.46)',
      },
      {
        amp: 110,
        freq: 0.0014,
        speed: 0.00032,
        phase: 1.15,
        yRatio: 0.42,
        thickness: 150,
        strokeColor: 'rgba(12, 69, 145, 0.32)',
        edgeColor: 'rgba(168, 204, 62, 0.22)',
      },
    ];

    const render = (time: number) => {
      if (isVisible) {
        const t = prefersReduced ? 1200 : time;
        smoothPX += (pointerX - smoothPX) * 0.04;
        smoothPY += (pointerY - smoothPY) * 0.04;

        ctx.clearRect(0, 0, width, height);
        ctx.globalCompositeOperation = 'screen';

        const step = Math.max(18, Math.floor(width / 72));
        const pointerOffsetY = (smoothPY - 0.5) * 65;
        const pointerPhaseShift = (smoothPX - 0.5) * 1.4;

        ribbons.forEach((r, idx) => {
          const baseY = height * r.yRatio + pointerOffsetY * (0.4 + idx * 0.18);
          const phase = t * r.speed + r.phase + pointerPhaseShift * (idx % 2 === 0 ? 1 : -0.7);

          const getY = (x: number, extraPhase = 0) =>
            baseY +
            Math.sin(x * r.freq + phase + extraPhase) * r.amp +
            Math.cos(x * r.freq * 1.75 - phase * 0.72) * (r.amp * 0.36);

          // Filled translucent silk ribbon body
          ctx.beginPath();
          for (let x = 0; x <= width + step; x += step) {
            const y = getY(x);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          for (let x = width + step; x >= 0; x -= step) {
            const waveWidth =
              r.thickness * (0.48 + 0.52 * Math.sin(x * 0.002 + phase * 1.15));
            ctx.lineTo(x, getY(x, 0.28) + waveWidth);
          }
          ctx.closePath();

          const grad = ctx.createLinearGradient(0, baseY - r.amp, width, baseY + r.amp + r.thickness);
          grad.addColorStop(0, 'rgba(8, 46, 98, 0.02)');
          grad.addColorStop(0.28, r.strokeColor);
          grad.addColorStop(0.72, r.strokeColor);
          grad.addColorStop(1, 'rgba(8, 46, 98, 0.02)');
          ctx.fillStyle = grad;
          ctx.fill();

          // Luminous crisp silk edge filament
          ctx.beginPath();
          for (let x = 0; x <= width + step; x += step) {
            const y = getY(x);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = r.edgeColor;
          ctx.lineWidth = idx === 0 || idx === 2 ? 1.8 : 1.2;
          ctx.stroke();

          // Secondary echo strand for silk depth
          ctx.beginPath();
          for (let x = 0; x <= width + step; x += step) {
            const y = getY(x, 0.24) + r.thickness * 0.28;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = r.edgeColor;
          ctx.globalAlpha = 0.26;
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.globalAlpha = 1;
        });

        ctx.globalCompositeOperation = 'source-over';
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);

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
      className={`pointer-events-none h-full w-full ${className}`}
    />
  );
}
