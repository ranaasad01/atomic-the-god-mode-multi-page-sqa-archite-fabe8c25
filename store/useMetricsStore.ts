"use client";

import { create } from "zustand";

export interface MetricsState {
  systemHealth: number;
  activeTestRun: boolean;
  p99Latency: number[];
  passedCount: number;
  failedCount: number;
  terminalLogs: string[];
  chaosLevel: number;
  networkPacketLoss: number;
  networkJitter: number;
  cpuStress: number;
  memoryStress: number;
  activeFaults: string[];
  triggerChaosEvent: (type: string) => void;
  injectFault: (componentId: string) => void;
  streamTerminalLog: (log: string) => void;
  setNetworkPacketLoss: (val: number) => void;
  setNetworkJitter: (val: number) => void;
  setCpuStress: (val: number) => void;
  setMemoryStress: (val: number) => void;
  setActiveTestRun: (val: boolean) => void;
  resetChaos: () => void;
}

export const useMetricsStore = create<MetricsState>((set, get) => ({
  systemHealth: 94,
  activeTestRun: false,
  p99Latency: [42, 38, 55, 61, 48, 52, 44, 67, 71, 58, 49, 53],
  passedCount: 1847,
  failedCount: 23,
  terminalLogs: [],
  chaosLevel: 0,
  networkPacketLoss: 0,
  networkJitter: 0,
  cpuStress: 0,
  memoryStress: 0,
  activeFaults: [],

  triggerChaosEvent: (type: string) => {
    const state = get();
    const degradation = type === "network" ? 8 : type === "cpu" ? 12 : 6;
    const newHealth = Math.max(10, state.systemHealth - degradation);
    const newLatency = state.p99Latency.map((v) =>
      Math.min(999, v + Math.floor(Math.random() * 80 + 20))
    );
    set({
      systemHealth: newHealth,
      p99Latency: newLatency,
      chaosLevel: Math.min(100, state.chaosLevel + 15),
      failedCount: state.failedCount + Math.floor(Math.random() * 5 + 1),
    });
  },

  injectFault: (componentId: string) => {
    const state = get();
    set({
      activeFaults: [...state.activeFaults, componentId],
      systemHealth: Math.max(5, state.systemHealth - 10),
      p99Latency: [...state.p99Latency.slice(1), Math.floor(Math.random() * 400 + 200)],
    });
  },

  streamTerminalLog: (log: string) => {
    const state = get();
    const logs = [...state.terminalLogs, log].slice(-200);
    set({ terminalLogs: logs });
  },

  setNetworkPacketLoss: (val: number) => {
    set({ networkPacketLoss: val });
    if (val > 20) get().triggerChaosEvent("network");
  },

  setNetworkJitter: (val: number) => {
    set({ networkJitter: val });
    if (val > 50) get().triggerChaosEvent("network");
  },

  setCpuStress: (val: number) => {
    set({ cpuStress: val });
    if (val > 60) get().triggerChaosEvent("cpu");
  },

  setMemoryStress: (val: number) => {
    set({ memoryStress: val });
    if (val > 60) get().triggerChaosEvent("memory");
  },

  setActiveTestRun: (val: boolean) => set({ activeTestRun: val }),

  resetChaos: () =>
    set({
      systemHealth: 94,
      chaosLevel: 0,
      networkPacketLoss: 0,
      networkJitter: 0,
      cpuStress: 0,
      memoryStress: 0,
      activeFaults: [],
      p99Latency: [42, 38, 55, 61, 48, 52, 44, 67, 71, 58, 49, 53],
      failedCount: 23,
    }),
}));
