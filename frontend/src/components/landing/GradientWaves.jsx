import React, { useRef, useEffect, useState, useCallback } from 'react';

/**
 * GradientWaves — Premium animated gradient wave background
 * Inspired by React Bits / DavidHDev react-bits
 *
 * Features:
 * - Animated gradient waves with configurable amplitude, speed, swell
 * - Mouse-reactive light that follows cursor
 * - Click-to-swell interaction
 * - prefers-reduced-motion support
 * - Lightweight Canvas implementation (no heavy dependencies)
 *
 * Props:
 * @param {string} waveColor - CSS color for wave gradient (e.g., "#06B6D4")
 * @param {number} amplitude - Wave amplitude (default: 2.5)
 * @param {number} swell - Swell intensity (default: 35)
 * @param {number} lightAngle - Light angle in degrees (default: 120)
 * @param {number} speed - Animation speed multiplier (default: 0.4)
 * @param {string} horizonColor - Horizon/base color (default: "#0A0F1D")
 * @param {string} backgroundColor - Background color (default: "#04070F")
 * @param {number} height - Height in pixels (default: full viewport)
 * @param {boolean} mouseInteraction - Enable mouse light tracking (default: true)
 * @param {boolean} swellOnClick - Enable click swell (default: true)
 * @param {string} className - Additional CSS classes
 * @param {React.ReactNode} children - Content to render over the waves
 */
export function GradientWaves({
  waveColor = '#06B6D4',
  amplitude = 2.5,
  swell = 35,
  lightAngle = 120,
  speed = 0.4,
  horizonColor = '#0A0F1D',
  backgroundColor = '#04070F',
  height,
  mouseInteraction = true,
  swellOnClick = true,
  className = '',
  children,
  style,
}) {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const mouseRef = useRef({ x: 0.5, y: 0.5 });
  const swellRef = useRef(0);
  const timeRef = useRef(0);
  const prefersReduced = useRef(false);
  const [isMounted, setIsMounted] = useState(false);

  // Parse hex to RGB
  const hexToRgb = (hex) => {
    const clean = hex.replace('#', '');
    const bigint = parseInt(clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean, 16);
    return [(bigint >> 16) & 255, (bigint >> 8) & 255, bigint & 255];
  };

  const waveRgb = hexToRgb(waveColor);
  const horizonRgb = hexToRgb(horizonColor);
  const bgRgb = hexToRgb(backgroundColor);

  // Initialize reduced motion check
  useEffect(() => {
    prefersReduced.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e) => { prefersReduced.current = e.matches; };
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  // Handle mouse movement for light tracking
  const handleMouseMove = useCallback((e) => {
    if (!mouseInteraction || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    mouseRef.current.x = (e.clientX - rect.left) / rect.width;
    mouseRef.current.y = (e.clientY - rect.top) / rect.height;
  }, [mouseInteraction]);

  // Handle click for swell effect
  const handleClick = useCallback((e) => {
    if (!swellOnClick || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    mouseRef.current.x = (e.clientX - rect.left) / rect.width;
    mouseRef.current.y = (e.clientY - rect.top) / rect.height;
    swellRef.current = 1;
  }, [swellOnClick]);

  // Animation loop
  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio, 2);
    const width = canvas.width = canvas.offsetWidth * dpr;
    const height = canvas.height = canvas.offsetHeight * dpr;

    ctx.scale(dpr, dpr);
    const cssWidth = canvas.offsetWidth;
    const cssHeight = canvas.offsetHeight;

    timeRef.current += 0.016 * speed;

    // Clear with background
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, cssWidth, cssHeight);

    if (prefersReduced.current) return;

    // Decay swell
    swellRef.current *= 0.95;

    // Wave parameters
    const waveCount = 4;
    const baseFrequency = 0.008;
    const time = timeRef.current;

    // Light position (mouse + lightAngle offset)
    const lightAngleRad = (lightAngle * Math.PI) / 180;
    const lightX = mouseRef.current.x * cssWidth + Math.cos(lightAngleRad) * 200;
    const lightY = mouseRef.current.y * cssHeight + Math.sin(lightAngleRad) * 200;

    // Draw waves from back to front
    for (let layer = 0; layer < waveCount; layer++) {
      const layerProgress = layer / (waveCount - 1);
      const layerAmplitude = amplitude * (0.5 + layerProgress * 0.8) * (1 + swellRef.current * 0.5);
      const layerSpeed = 0.3 + layerProgress * 0.4;
      const layerOffset = layer * 80;

      // Create gradient for this wave layer
      const gradient = ctx.createLinearGradient(0, 0, cssWidth, cssHeight);

      // Wave color with varying opacity
      const alpha = 0.15 - layerProgress * 0.05;
      gradient.addColorStop(0, `rgba(${waveRgb[0]}, ${waveRgb[1]}, ${waveRgb[2]}, ${alpha})`);
      gradient.addColorStop(0.5, `rgba(${waveRgb[0]}, ${waveRgb[1]}, ${waveRgb[2]}, ${alpha * 0.5})`);
      gradient.addColorStop(1, `rgba(${horizonRgb[0]}, ${horizonRgb[1]}, ${horizonRgb[2]}, 0)`);

      ctx.fillStyle = gradient;

      // Draw wave path
      ctx.beginPath();
      ctx.moveTo(0, cssHeight);

      const segments = 50;
      for (let i = 0; i <= segments; i++) {
        const x = (i / segments) * cssWidth;
        const progress = x / cssWidth;

        // Multi-octave noise simulation
        let y = cssHeight * 0.6 + layerOffset;

        // Primary wave
        y += Math.sin(progress * 12 + time * layerSpeed) * layerAmplitude * 20;
        y += Math.sin(progress * 8 - time * layerSpeed * 1.3) * layerAmplitude * 12;

        // Swell effect
        if (swellRef.current > 0.01) {
          const dx = x - lightX;
          const dy = cssHeight * 0.6 + layerOffset - lightY;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const swellFactor = Math.max(0, 1 - dist / (300 + swell * 10));
          y -= swellFactor * swellRef.current * swell * 2;
        }

        ctx.lineTo(x, y);
      }

      ctx.lineTo(cssWidth, cssHeight);
      ctx.closePath();
      ctx.fill();
    }

    // Draw light glow
    if (mouseInteraction) {
      const glowRadius = 300 + swellRef.current * 100;
      const lightGradient = ctx.createRadialGradient(lightX, lightY, 0, lightX, lightY, glowRadius);
      lightGradient.addColorStop(0, `rgba(${waveRgb[0]}, ${waveRgb[1]}, ${waveRgb[2]}, 0.15)`);
      lightGradient.addColorStop(0.3, `rgba(${waveRgb[0]}, ${waveRgb[1]}, ${waveRgb[2]}, 0.05)`);
      lightGradient.addColorStop(1, `rgba(${waveRgb[0]}, ${waveRgb[1]}, ${waveRgb[2]}, 0)`);

      ctx.fillStyle = lightGradient;
      ctx.fillRect(0, 0, cssWidth, cssHeight);
    }

    animationRef.current = requestAnimationFrame(animate);
  }, [amplitude, swell, speed, lightAngle, backgroundColor, waveColor, horizonColor, mouseInteraction]);

  // Start animation on mount
  useEffect(() => {
    setIsMounted(true);

    // Add event listeners
    if (mouseInteraction) {
      window.addEventListener('mousemove', handleMouseMove);
    }
    if (swellOnClick) {
      window.addEventListener('click', handleClick);
    }

    // Start animation loop
    animate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('click', handleClick);
    };
  }, [animate, handleMouseMove, handleClick, mouseInteraction, swellOnClick]);

  if (!isMounted) {
    return (
      <div
        className={className}
        style={{
          ...style,
          backgroundColor,
          minHeight: height || '100vh',
          width: '100%'
        }}
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{
        ...style,
        minHeight: height || '100vh',
        width: '100%'
      }}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 -z-10 w-full h-full"
        style={{ display: 'block' }}
        aria-hidden="true"
      />
      {children && (
        <div className="relative z-10" style={{ minHeight: '100%' }}>
          {children}
        </div>
      )}
    </div>
  );
}

export default GradientWaves;