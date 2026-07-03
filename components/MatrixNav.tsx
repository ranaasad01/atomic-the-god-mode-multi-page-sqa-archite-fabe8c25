"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, GitBranch, Terminal, FileCode, Menu, X, Circle } from 'lucide-react';
import { useMetricsStore } from "@/store/useMetricsStore";

const navItems = [
  { href: "/", icon: Activity, labelKey: "nav.dashboard" },
  { href: "/automation", icon: Terminal, labelKey: "nav.automation" },
  { href: "/pipeline", icon: GitBranch, labelKey: "nav.pipeline" },
  { href: "/methodology", icon: FileCode, labelKey: "nav.methodology" },
];

function MiniSparkCanvas({ data }: { data: number[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const max = Math.max(...data, 1);
    const min = Math.min(...data, 0);
    const range = max - min || 1;

    ctx.beginPath();
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 1.5;
    ctx.shadowColor = "#10b981";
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
  const t = useTranslations();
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
    systemHealth > 70 ? "#10b981" : systemHealth > 40 ? "#f59e0b" : "#ef4444";

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        className="fixed top-4 left-4 z-50 md:hidden p-2 rounded-lg bg-zinc-900 border border-white/10 text-emerald-400"
      >
        {open ? <X size={18} /> : <Menu size={18} />}
      </button>

      <motion.aside
        initial={{ x: -280 }}
        animate={{ x: 0 }}
        className="fixed left-0 top-0 h-full w-64 z-40 hidden md:flex flex-col"
        style={{
          background: "linear-gradient(180deg, #0a0a0f 0%, #050508 100%)",
          borderRight: "1px solid rgba(16,185,129,0.15)",
        }}
      >
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(16,185,129,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,0.8) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        <div className="relative px-5 pt-6 pb-4 border-b border-white/5">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center">
              <Activity size={14} className="text-emerald-400" />
            </div>
            <div>
              <p className="text-[11px] font-mono text-emerald-400 tracking-widest uppercase">
                QE Command
              </p>
              <p className="text-[9px] font-mono text-zinc-600 tracking-wider">
                v4.2.1-enterprise
              </p>
            </div>
          </div>
        </div>

        <nav className="relative flex-1 px-3 py-4 space-y-1">
          {navItems.map(({ href, icon: Icon, labelKey }) => {
            const active = pathname === href;
            return (
              <Link key={href} href={href}>
                <motion.div
                  whileHover={{ x: 4 }}
                  transition={{ type: "spring", stiffness: 100, damping: 15 }}
                  className={
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-mono transition-all duration-200 " +
                    (active
                      ? "bg-emerald-500/10 border border-emerald-500/25 text-emerald-400"
                      : "text-zinc-500 hover:text-zinc-300 hover:bg-white/5 border border-transparent")
                  }
                >
                  <Icon size={15} />
                  <span className="tracking-wide text-[12px]">{t(labelKey)}</span>
                  {active && (
                    <motion.div
                      layoutId="nav-indicator"
                      className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-400"
                    />
                  )}
                </motion.div>
              </Link>
            );
          })}
        </nav>

        <div className="relative px-4 pb-5 space-y-3 border-t border-white/5 pt-4">
          <p className="text-[9px] font-mono text-zinc-600 tracking-widest uppercase mb-2">
            Runner Telemetry
          </p>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-zinc-500">CPU</span>
              <MiniSparkCanvas data={cpuData} />
              <span className="text-[10px] font-mono text-emerald-400 w-8 text-right">
                {cpuData[cpuData.length - 1]}%
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-zinc-500">RAM</span>
              <MiniSparkCanvas data={ramData} />
              <span className="text-[10px] font-mono text-cyan-400 w-8 text-right">
                {ramData[ramData.length - 1]}%
              </span>
            </div>
          </div>

          <div className="mt-3 p-2.5 rounded-lg bg-black/40 border border-white/5">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[9px] font-mono text-zinc-600 uppercase tracking-widest">
                System Health
              </span>
              <span
                className="text-[10px] font-mono font-bold"
                style={{ color: healthColor }}
              >
                {systemHealth}%
              </span>
            </div>
            <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: healthColor }}
                animate={{ width: systemHealth + "%" }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              />
            </div>
          </div>

          <div className="flex items-center gap-2 mt-2">
            <Circle
              size={6}
              className={
                activeTestRun
                  ? "text-emerald-400 fill-emerald-400"
                  : "text-zinc-600 fill-zinc-600"
              }
            />
            <span className="text-[9px] font-mono text-zinc-500 tracking-widest uppercase">
              {activeTestRun ? t("nav.active") : t("nav.idle")}
            </span>
            <span className="ml-auto text-[9px] font-mono text-zinc-600">
              {passedCount.toLocaleString("en-US")} /{" "}
              {(passedCount + failedCount).toLocaleString("en-US")}
            </span>
          </div>
        </div>
      </motion.aside>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 bg-black/60 md:hidden"
            onClick={() => setOpen(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
}
