'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from 'motion/react';

interface FloatingProductProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Parallax intensity multiplier. 0 = static, 1 = standard, 2 = strong */
  depth?: number;
  /** Initial rotation in degrees */
  rotate?: number;
  /** Spring config for smooth mouse tracking */
  springConfig?: { stiffness?: number; damping?: number; mass?: number };
  className?: string;
}

export function FloatingProduct({
  src,
  alt,
  width,
  height,
  depth = 1,
  rotate = 0,
  springConfig = { stiffness: 150, damping: 20, mass: 0.5 },
  className = '',
}: FloatingProductProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  // Raw mouse position (0 = center of screen)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Smoothed spring values for fluid motion
  const springX = useSpring(mouseX, springConfig);
  const springY = useSpring(mouseY, springConfig);

  // Map spring values to translate, scaled by depth
  const x = useTransform(springX, (v) => v * depth * 30);
  const y = useTransform(springY, (v) => v * depth * 20);

  // Subtle rotation based on mouse position
  const r = useTransform(springX, (v) => v * depth * 3);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (shouldReduceMotion) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    // Normalize to -1..1 from center of viewport
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    mouseX.set((e.clientX - centerX) / centerX);
    mouseY.set((e.clientY - centerY) / centerY);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  if (shouldReduceMotion) {
    return (
      <div
        ref={containerRef}
        className={`pointer-events-none select-none ${className}`}
        style={{ width, height }}
      >
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          className="w-full h-full object-contain drop-shadow-lg"
          priority
        />
      </div>
    );
  }

  return (
    <motion.div
      ref={containerRef}
      className={`pointer-events-none select-none ${className}`}
      style={{
        width,
        height,
        x,
        y,
        rotate: r,
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.8, rotate: rotate - 10 }}
        animate={{ opacity: 1, scale: 1, rotate }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="w-full h-full"
      >
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          className="w-full h-full object-contain drop-shadow-lg"
          priority
        />
      </motion.div>
    </motion.div>
  );
}
