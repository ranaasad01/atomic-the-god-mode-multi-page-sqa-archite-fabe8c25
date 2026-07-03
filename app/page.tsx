import QuantumSphereCanvas from '@/components/QuantumSphereCanvas';
import TelemetryGrid from '@/components/TelemetryGrid';

export default function Home() {
  return (
    <main className="min-h-screen p-6 pt-16 md:pt-6 md:pl-72">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase">Mission Control</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold font-mono text-zinc-100">
          QE Command{' '}
          <span className="text-emerald-400" style={{ textShadow: '0 0 16px rgba(16,185,129,0.6)' }}>Center</span>
        </h1>
        <p className="text-zinc-500 text-sm mt-2 font-mono">
          Real-time telemetry · Chaos orchestration · Autonomous test intelligence
        </p>
      </div>

      {/* Main grid: Sphere + Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Quantum Sphere Panel */}
        <div
          className="relative rounded-xl border border-emerald-500/20 bg-zinc-900/60 backdrop-blur-sm overflow-hidden flex items-center justify-center"
          style={{ minHeight: '420px' }}
        >
          <div className="absolute top-3 left-4 z-10">
            <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase">Quantum Sphere · p99 Latency</span>
          </div>
          <QuantumSphereCanvas />
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 gap-4 content-start">
          <KpiCard label="System Health" value="94%" color="emerald" sub="Nominal" />
          <KpiCard label="Tests Passed" value="1,847" color="cyan" sub="+12 this run" />
          <KpiCard label="Tests Failed" value="23" color="crimson" sub="3 flaky" />
          <KpiCard label="p99 Latency" value="53ms" color="amber" sub="Δ +2ms" />
          <KpiCard label="Active Runners" value="16" color="emerald" sub="Parallelized" />
          <KpiCard label="Chaos Level" value="0%" color="amber" sub="Stable" />
        </div>
      </div>

      {/* Telemetry Grid */}
      <TelemetryGrid />
    </main>
  );
}

function KpiCard({
  label,
  value,
  color,
  sub,
}: {
  label: string;
  value: string;
  color: 'emerald' | 'cyan' | 'crimson' | 'amber';
  sub: string;
}) {
  const colorMap = {
    emerald: 'text-emerald-400 border-emerald-500/30',
    cyan: 'text-cyan-400 border-cyan-500/30',
    crimson: 'text-red-400 border-red-500/30',
    amber: 'text-amber-400 border-amber-500/30',
  };
  return (
    <div
      className={`rounded-xl border bg-zinc-900/60 backdrop-blur-sm p-4 flex flex-col gap-1 ${colorMap[color]}`}
    >
      <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider">{label}</span>
      <span className={`text-2xl font-bold font-mono ${colorMap[color].split(' ')[0]}`}>{value}</span>
      <span className="text-xs text-zinc-600 font-mono">{sub}</span>
    </div>
  );
}
