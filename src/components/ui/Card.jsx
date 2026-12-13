import { useRef } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion';
import { cn } from '@/utils/cn';

export function GlassCard({ children, className = '', hoverable = false, ...props }) {
  return (
    <div
      className={cn(
        'glass-card rounded-2xl p-5',
        hoverable && 'hover:-translate-y-0.5 hover:shadow-card-3d',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/**
 * Smooth GPU-composited 3D perspective card using MotionValues + springs
 * (zero React re-renders on mouse move; naturally inactive on touch devices).
 */
export function TiltCard({ children, className = '', intensity = 6, ...props }) {
  const cardRef = useRef(null);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawGlareX = useMotionValue(50);
  const rawGlareY = useMotionValue(50);
  const rawGlareOpacity = useMotionValue(0);

  const springConfig = { stiffness: 260, damping: 24, mass: 0.6 };
  const rotateX = useSpring(rawRotateX, springConfig);
  const rotateY = useSpring(rawRotateY, springConfig);
  const glareOpacity = useSpring(rawGlareOpacity, { stiffness: 220, damping: 26 });

  const glareBackground = useMotionTemplate`radial-gradient(circle at ${rawGlareX}% ${rawGlareY}%, rgba(255,255,255,0.22), transparent 55%)`;

  const handlePointerMove = (event) => {
    if (event.pointerType !== 'mouse') return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    rawRotateY.set((x - 0.5) * intensity * 2);
    rawRotateX.set((0.5 - y) * intensity * 2);
    rawGlareX.set(x * 100);
    rawGlareY.set(y * 100);
    rawGlareOpacity.set(1);
  };

  const handlePointerLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    rawGlareOpacity.set(0);
  };

  return (
    <div className="perspective-1000">
      <motion.div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        whileTap={{ scale: 0.985 }}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className={cn(
          'glass-card relative overflow-hidden rounded-2xl will-change-transform hover:shadow-card-3d',
          className
        )}
        {...props}
      >
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            opacity: glareOpacity,
            background: glareBackground,
          }}
        />
        <div className="relative z-10">{children}</div>
      </motion.div>
    </div>
  );
}
