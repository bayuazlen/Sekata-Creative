import { type ReactNode, useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';

interface SectionRevealProps {
  children: ReactNode;
  className?: string;
}

/**
 * Animates inner section content smoothly on scroll WITHOUT moving or shrinking
 * the full-bleed background edges — completely eliminating horizontal seam gaps.
 */
export function SectionReveal({ children, className = '' }: SectionRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 95%', 'start 35%'],
  });

  const y = useTransform(scrollYProgress, [0, 1], [40, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.982, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.45, 1], [0.32, 0.88, 1]);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <motion.div
        style={{ y, scale, opacity, transformOrigin: '50% 15%' }}
      >
        {children}
      </motion.div>
    </div>
  );
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function buildSmoothGradient(fromHex: string, toHex: string): string {
  const [r1, g1, b1] = hexToRgb(fromHex);
  const [r2, g2, b2] = hexToRgb(toHex);
  const stops: string[] = [];
  const steps = 10;

  // Smoothstep easing prevents banding and eliminates abrupt hard transition edges
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const eased = t * t * (3 - 2 * t);
    const r = Math.round(r1 + (r2 - r1) * eased);
    const g = Math.round(g1 + (g2 - g1) * eased);
    const b = Math.round(b1 + (b2 - b1) * eased);
    stops.push(`rgb(${r}, ${g}, ${b}) ${(t * 100).toFixed(1)}%`);
  }

  return `linear-gradient(to bottom, ${stops.join(', ')})`;
}

interface SectionSheetProps {
  children: ReactNode;
  /** Background color of the section directly ABOVE */
  fromColor: string;
  /** Background color of this section */
  bgColor: string;
  className?: string;
}

/**
 * Seamless multi-stop atmospheric gradient transition bridge between contrasting
 * sections (dark ↔ light). Replaces harsh horizontal cliff lines with a silky,
 * continuous Sekata-themed dissolve + subtle lime horizon shimmer.
 */
export function SectionSheet({
  children,
  fromColor,
  bgColor,
  className = '',
}: SectionSheetProps) {
  const gradientCss = buildSmoothGradient(fromColor, bgColor);

  return (
    <div
      style={{ backgroundColor: bgColor }}
      className={`relative -mt-px ${className}`}
    >
      {/* Tall smooth multi-stop gradient dissolve bridging previous section to this one */}
      <div
        aria-hidden="true"
        style={{ backgroundImage: gradientCss }}
        className="pointer-events-none relative h-32 w-full overflow-hidden sm:h-40 lg:h-44"
      >
        <div
          className="absolute inset-0 opacity-30"
          style={{
            background:
              'radial-gradient(55% 80% at 50% 50%, rgba(168, 204, 62, 0.22) 0%, transparent 72%)',
          }}
        />
      </div>

      {/* Seamless full-bleed section body directly matching the gradient bottom */}
      <div className="relative z-10 -mt-px">{children}</div>
    </div>
  );
}
