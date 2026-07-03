'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Activity, GitBranch, Terminal, FileCode, Menu, X } from 'lucide-react';
import { useMetricsStore } from '@/store/useMetricsStore';

const navItems = [
  { href: '/', icon: Activity, label: 'Dashboard' },
  { href: '/automation', icon: Terminal, label: 'Automation Suite' },
  { href: '/pipeline', icon: GitBranch, label: 'Pipeline Gate' },
  { href: '/methodology', icon: FileCode, label: 'Methodology' },
];

function MiniSparkCanvas({ data }: { data: number[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const max = Math.max(...data, 1);
    const min = Math.min(...data, 0);
    const range = max - min || 1;

    ctx.beginPath();
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 1.5;
    ctx.shadowColor = '#10b981';
    ctx.shadowBlur = 4;

    data.forEach((val, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - ((val - min) / range) * h * 0.85 - h * 0.075;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }, [data]);

  return <canvas ref={canvasRef} width={80} height={24} className="opacity-80" />;
}

export default function MatrixNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [tick, setTick] = useState(0);
  const { systemHealth, activeTestRun, passedCount, failedCount } = useMetricsStore();

  useEffect(() => {
    const id = setInterval(() => setTick((n) => n + 1), 1200);
    return () => clearInterval(id);
  }, []);

  const cpuData = Array.from({ length: 12 }, (_, i) =>
    Math.floor(30 + Math.sin((tick + i) * 0.7) * 20 + Math.random() * 10)
  );
  const ramData = Array.from({ length: 12 }, (_, i) =>
    Math.floor(55 + Math.cos((tick + i) * 0.5) * 15 + Math.random() * 8)
  );

  const healthColor =
    systemHealth > 70 ? '#10b981' : systemHealth > 40 ? '#f59e0b' : '#ef4444';

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-5 border-b border-emerald-500/10">
        <div className="flex items-center gap-2 mb-1">
          <span
            className="w-2 h-2 rounded-full animate-pulse"
            style={{ background: healthColor }}
          />
          <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase">
            QE Command
          </span>
        </div>
        <div className="text-lg font-bold font-mono text-zinc-100">Center</div>
        <div className="text-xs text-zinc-600 font-mono mt-0.5">v2.4.1 · PROD</div>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map(({ href, icon: Icon, label }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-mono transition-all duration-200 ${
                active
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                  : 'text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/60 border border-transparent'
              }`}
            >
              <Icon size={15} />
              <span>{label}</span>
              {active && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Live Stats */}
      <div className="p-4 border-t border-emerald-500/10 space-y-3">
        <div className="text-xs font-mono text-zinc-600 uppercase tracking-wider mb-2">
          Runner Telemetry
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-zinc-500">CPU</span>
            <MiniSparkCanvas data={cpuData} />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-zinc-500">RAM</span>
            <MiniSparkCanvas data={ramData} />
          </div>
        </div>

        <div className="pt-2 border-t border-zinc-800">
          <div className="flex justify-between text-xs font-mono mb-1">
            <span className="text-zinc-500">Health</span>
            <span style={{ color: healthColor }}>{systemHealth}%</span>
          </div>
          <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{ width: `${systemHealth}%`, background: healthColor }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <div className="bg-zinc-900 rounded-lg p-2 border border-zinc-800">
            <div className="text-xs text-zinc-600 font-mono">Passed</div>
            <div className="text-sm font-bold font-mono text-emerald-400">
              {passedCount.toLocaleString('en-US')}
            </div>
          </div>
          <div className="bg-zinc-900 rounded-lg p-2 border border-zinc-800">
            <div className="text-xs text-zinc-600 font-mono">Failed</div>
            <div className="text-sm font-bold font-mono text-red-400">{failedCount}</div>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              activeTestRun ? 'bg-emerald-400 animate-pulse' : 'bg-zinc-600'
            }`}
          />
          <span className="text-xs font-mono text-zinc-500">
            {activeTestRun ? 'Test run active' : 'Idle'}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed top-4 left-4 z-50 md:hidden p-2 rounded-lg bg-zinc-900 border border-white/10 text-emerald-400"
      >
        {open ? <X size={18} /> : <Menu size={18} />}
      </button>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <motion.aside
            key="mobile-nav"
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed left-0 top-0 h-full w-64 z-40 md:hidden"
            style={{
              background: 'linear-gradient(180deg, #0a0a0f 0%, #050508 100%)',
              borderRight: '1px solid rgba(16,185,129,0.15)',
            }}
          >
            <SidebarContent />
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Desktop sidebar */}
      <motion.aside
        initial={{ x: -280 }}
        animate={{ x: 0 }}
        transition={{ type: 'spring', stiffness: 120, damping: 20 }}
        className="fixed left-0 top-0 h-full w-64 z-40 hidden md:flex flex-col"
        style={{
          background: 'linear-gradient(180deg, #0a0a0f 0%, #050508 100%)',
          borderRight: '1px solid rgba(16,185,129,0.15)',
        }}
      >
        <SidebarContent />
      </motion.aside>
    </>
  );
}
