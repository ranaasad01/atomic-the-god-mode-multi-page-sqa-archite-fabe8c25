'use client';

import { useEffect, useState } from 'react';
import { useMetricsStore } from '@/store/useMetricsStore';

function generatePoisson(lambda: number): number {
  let L = Math.exp(-lambda);
  let k = 0;
  let p = 1;
  do {
    k++;
    p *= Math.random();
  } while (p > L);
  return k - 1;
}

function Sparkline({
  data,
  color,
  height = 56,
}: {
  data: number[];
  color: string;
  height?: number;
}) {
  if (data.length < 2) return null;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const w = 300;
  const h = height;
  const pts = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - ((v - min) / range) * (h - 8) - 4;
      return `${x},${y}`;
    })
    .join(' ');

  const areaPoints = [
    `0,${h}`,
    ...data.map((v, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - ((v - min) / range) * (h - 8) - 4;
      return `${x},${y}`;
    }),
    `${w},${h}`,
  ].join(' ');

  const last = data[data.length - 1];
  const dotX = w;
  const dotY = h - ((last - min) / range) * (h - 8) - 4;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="w-full"
      style={{ height }}
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={`grad-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={areaPoints} fill={`url(#grad-${color.replace('#', '')})`} />
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx={dotX} cy={dotY} r="3" fill={color} opacity="0.9">
        <animate attributeName="r" values="2;4;2" dur="1.5s" repeatCount="indefinite" />
      </circle>
    </svg>
  );
}

export default function TelemetryGrid() {
  const { p99Latency } = useMetricsStore();

  const [rpsData, setRpsData] = useState<number[]>(() =>
    Array.from({ length: 24 }, () => 80 + generatePoisson(40))
  );
  const [flakinessData, setFlakinessData] = useState<number[]>(() =>
    Array.from({ length: 24 }, () =>
      parseFloat((Math.random() * 4 + 0.5).toFixed(2))
    )
  );
  const [latencyHistory, setLatencyHistory] = useState<number[]>(() =>
    p99Latency.slice(-24)
  );

  useEffect(() => {
    const id = setInterval(() => {
      setRpsData((prev) => [...prev.slice(1), 80 + generatePoisson(40)]);
      setFlakinessData((prev) => {
        const last = prev[prev.length - 1];
        const next = Math.max(
          0,
          Math.min(10, last + (Math.random() - 0.48) * 0.6)
        );
        return [...prev.slice(1), parseFloat(next.toFixed(2))];
      });
      setLatencyHistory((prev) => {
        const last = prev[prev.length - 1] ?? 50;
        const next = Math.max(
          10,
          Math.min(300, last + (Math.random() - 0.45) * 12)
        );
        return [...prev.slice(1), Math.round(next)];
      });
    }, 900);
    return () => clearInterval(id);
  }, []);

  const currentRps = rpsData[rpsData.length - 1];
  const currentFlakiness = flakinessData[flakinessData.length - 1];
  const currentLatency = latencyHistory[latencyHistory.length - 1];

  const panels = [
    {
      title: 'Throughput (RPS)',
      subtitle: 'Poisson distribution model',
      value: `${currentRps} req/s`,
      data: rpsData,
      color: '#06b6d4',
      badge: 'LIVE',
      badgeColor: 'text-cyan-400 border-cyan-500/40',
    },
    {
      title: 'Flakiness Regression Index',
      subtitle: 'Variance σ² model · rolling 24-sample',
      value: `${currentFlakiness.toFixed(2)}%`,
      data: flakinessData,
      color: '#f59e0b',
      badge: currentFlakiness > 3 ? 'WARN' : 'OK',
      badgeColor:
        currentFlakiness > 3
          ? 'text-amber-400 border-amber-500/40'
          : 'text-emerald-400 border-emerald-500/40',
    },
    {
      title: 'p99 Latency Trend',
      subtitle: 'Streaming telemetry · ms',
      value: `${currentLatency ?? 0}ms`,
      data: latencyHistory,
      color: '#10b981',
      badge: (currentLatency ?? 0) > 150 ? 'DEGRADED' : 'NOMINAL',
      badgeColor:
        (currentLatency ?? 0) > 150
          ? 'text-red-400 border-red-500/40'
          : 'text-emerald-400 border-emerald-500/40',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {panels.map((panel) => (
        <div
          key={panel.title}
          className="rounded-xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm p-4"
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-mono text-zinc-400 uppercase tracking-wider">
              {panel.title}
            </span>
            <span
              className={`text-xs font-mono border rounded px-1.5 py-0.5 ${panel.badgeColor}`}
            >
              {panel.badge}
            </span>
          </div>
          <div
            className="text-xl font-bold font-mono mb-1"
            style={{ color: panel.color }}
          >
            {panel.value}
          </div>
          <p className="text-xs text-zinc-600 font-mono mb-3">{panel.subtitle}</p>
          <Sparkline data={panel.data} color={panel.color} />
        </div>
      ))}
    </div>
  );
}
