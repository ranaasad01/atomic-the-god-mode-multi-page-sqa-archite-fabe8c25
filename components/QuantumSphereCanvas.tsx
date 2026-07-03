'use client';

import { useEffect, useRef } from 'react';
import { useMetricsStore } from '@/store/useMetricsStore';

export default function QuantumSphereCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const { p99Latency, systemHealth, chaosLevel } = useMetricsStore();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Sync canvas resolution to display size
    const sync = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width || 400;
      canvas.height = rect.height || 400;
    };
    sync();

    const ro = new ResizeObserver(sync);
    ro.observe(canvas);

    let t = 0;
    const POINTS = 320;

    function draw() {
      if (!canvas || !ctx) return;
      const W = canvas.width;
      const H = canvas.height;
      const cx = W / 2;
      const cy = H / 2;
      const R = Math.min(W, H) * 0.38;

      ctx.clearRect(0, 0, W, H);

      const avgLatency =
        p99Latency.length > 0
          ? p99Latency.reduce((a, b) => a + b, 0) / p99Latency.length
          : 50;
      const chaos = (chaosLevel ?? 0) / 100;
      const warpFactor = (avgLatency / 100) * chaos * 0.4;

      for (let i = 0; i < POINTS; i++) {
        const phi = Math.acos(1 - (2 * i) / POINTS);
        const theta = Math.PI * (1 + Math.sqrt(5)) * i;

        const warp = warpFactor * Math.sin(i * 0.3 + t * 2) * R * 0.3;
        const r = R + warp + Math.sin(t * 0.8 + i * 0.05) * R * 0.04;

        const x = cx + r * Math.sin(phi) * Math.cos(theta + t * 0.3);
        const y = cy + r * Math.sin(phi) * Math.sin(theta + t * 0.3) * 0.55;
        const z = r * Math.cos(phi);

        const depth = (z + R) / (2 * R);
        const size = depth * 2.5 + 0.5;
        const alpha = depth * 0.7 + 0.1;

        const healthRatio = systemHealth / 100;
        const r_c = Math.floor(16 + (1 - healthRatio) * 239);
        const g_c = Math.floor(185 * healthRatio + chaos * 30);
        const b_c = Math.floor(129 * healthRatio);

        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r_c},${g_c},${b_c},${alpha})`;
        ctx.fill();

        if (chaos > 0.3 && i % 8 === 0) {
          const nx = cx + (r + 8) * Math.sin(phi) * Math.cos(theta + t * 0.3);
          const ny = cy + (r + 8) * Math.sin(phi) * Math.sin(theta + t * 0.3) * 0.55;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(nx, ny);
          ctx.strokeStyle = `rgba(239,68,68,${chaos * 0.3})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }

      // Core glow
      const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.6);
      gradient.addColorStop(0, 'rgba(16,185,129,0.06)');
      gradient.addColorStop(1, 'rgba(16,185,129,0)');
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.6, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();

      t += 0.008;
      animRef.current = requestAnimationFrame(draw);
    }

    animRef.current = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animRef.current);
      ro.disconnect();
    };
  }, [p99Latency, systemHealth, chaosLevel]);

  return (
    <div className="relative w-full" style={{ minHeight: '380px', height: '100%' }}>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ display: 'block' }}
      />
    </div>
  );
}
