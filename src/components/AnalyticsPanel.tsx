import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { BarChart, Zap, TrendingUp, Sparkles, Activity, ShieldCheck, Heart, User } from "lucide-react";

interface AnalyticsPanelProps {
  totalTransmissions: number;
  sessionState: string;
  responseMode: "voice" | "text";
}

export const AnalyticsPanel: React.FC<AnalyticsPanelProps> = ({ 
  totalTransmissions, 
  sessionState, 
  responseMode 
}) => {
  const [latencyPoints, setLatencyPoints] = useState<number[]>([14, 18, 15, 12, 19, 14, 16, 15, 13, 14]);
  const [synapsesFired, setSynapsesFired] = useState(48202);
  const [activeTab, setActiveTab] = useState<"stream" | "bandwidth" | "emotion">("stream");

  // Keep generating slightly updated points if the session is active to simulate real-time stream graph telemetry
  useEffect(() => {
    const interval = setInterval(() => {
      setSynapsesFired(prev => prev + Math.floor(Math.random() * 5) + 1);
      
      if (sessionState !== "disconnected") {
        setLatencyPoints(prev => {
          const nextVal = Math.max(10, Math.min(28, prev[prev.length - 1] + Math.floor(Math.random() * 5) - 2));
          return [...prev.slice(1), nextVal];
        });
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [sessionState]);

  // Compute stats
  const peakLatency = Math.max(...latencyPoints);
  const averageLatency = Math.round(latencyPoints.reduce((a, b) => a + b, 0) / latencyPoints.length);
  const bandwidthSavings = responseMode === "text" ? "95%" : "0% (Raw Audio PCM)";

  return (
    <div className="bg-zinc-950/20 border border-white/5 rounded-3xl p-6 md:p-8 space-y-6 backdrop-blur-md relative overflow-hidden">
      
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Activity className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-lg font-serif italic text-white leading-snug">Neural Telemetry // Sandbox</h3>
            <p className="text-[9px] font-mono uppercase tracking-widest text-zinc-500">Live stream bandwidth & emotional indexes</p>
          </div>
        </div>

        {/* Dashboard switcher */}
        <div className="inline-flex bg-zinc-900/50 border border-white/5 p-1 rounded-xl text-[9px] font-mono uppercase tracking-wider">
          <button 
            onClick={() => setActiveTab("stream")}
            className={`px-3 py-1.5 rounded-lg transition-all ${activeTab === "stream" ? "bg-fuchsia-500/10 text-fuchsia-400 font-semibold" : "text-zinc-500 hover:text-zinc-300"}`}
          >
            Stream speed
          </button>
          <button 
            onClick={() => setActiveTab("bandwidth")}
            className={`px-3 py-1.5 rounded-lg transition-all ${activeTab === "bandwidth" ? "bg-fuchsia-500/10 text-fuchsia-400 font-semibold" : "text-zinc-500 hover:text-zinc-300"}`}
          >
            Bandwidth
          </button>
          <button 
            onClick={() => setActiveTab("emotion")}
            className={`px-3 py-1.5 rounded-lg transition-all ${activeTab === "emotion" ? "bg-fuchsia-500/10 text-fuchsia-400 font-semibold" : "text-zinc-500 hover:text-zinc-300"}`}
          >
            Sass Factor
          </button>
        </div>
      </div>

      {activeTab === "stream" && (
        <div className="space-y-6">
          {/* Top 3 bento cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-4 space-y-1">
              <span className="text-[8px] font-mono uppercase tracking-widest text-zinc-500 block">Neural Latency</span>
              <p className="text-2xl font-light text-zinc-100">{averageLatency} ms</p>
              <span className="text-[8px] font-mono text-emerald-500 uppercase tracking-widest">Ultra Low Stream</span>
            </div>
            
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-4 space-y-1">
              <span className="text-[8px] font-mono uppercase tracking-widest text-zinc-500 block">Jitter rate</span>
              <p className="text-2xl font-light text-zinc-100">{peakLatency - averageLatency} ms</p>
              <span className="text-[8px] font-mono text-zinc-500 uppercase tracking-widest">Optimal transmission</span>
            </div>

            <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-4 col-span-2 md:col-span-1 space-y-1">
              <span className="text-[8px] font-mono uppercase tracking-widest text-zinc-500 block">Transfers</span>
              <p className="text-2xl font-light text-zinc-100">{synapsesFired.toLocaleString()}</p>
              <span className="text-[8px] font-mono text-indigo-400 uppercase tracking-widest">Synapses Fired</span>
            </div>
          </div>

          {/* SASSY SVG WAVE CHART */}
          <div className="space-y-2">
            <div className="flex justify-between items-center pl-1 text-[9px] font-mono uppercase tracking-widest text-zinc-500">
              <span>Latency Waveform (ms)</span>
              <span>Buffer Sync: Active // {averageLatency}ms</span>
            </div>
            
            <div className="bg-black/40 border border-white/5 rounded-2xl p-4 h-40 flex items-end justify-between relative overflow-hidden group">
              
              <div className="absolute inset-0 pointer-events-none opacity-40"
                   style={{ backgroundImage: 'radial-gradient(circle, #2b2b2b 0.5px, transparent 0.5px)', backgroundSize: '16px 16px' }} />

              <div className="absolute top-4 left-4 flex gap-1 items-center z-10">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                <span className="text-[8px] font-mono uppercase tracking-widest text-emerald-400 font-semibold">T-Node Transmitting</span>
              </div>

              {/* Responsive custom-animated SVG vector line */}
              <svg className="absolute inset-0 w-full h-full p-2" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ec4899" stopOpacity="0.15" />
                    <stop offset="100%" stopColor="#ec4899" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <path 
                  d={`M ${latencyPoints.map((val, idx) => `${(idx / (latencyPoints.length - 1)) * 100}%, ${120 - ((val - 10) / 20) * 100}`).join(" L ")} L 100%, 150 L 0%, 150 Z`}
                  fill="url(#chartGradient)"
                />
                <path 
                  d={`M ${latencyPoints.map((val, idx) => `${(idx / (latencyPoints.length - 1)) * 100}%, ${120 - ((val - 10) / 20) * 100}`).join(" L ")}`}
                  fill="none"
                  stroke="#ec4899"
                  strokeWidth="2"
                  className="transition-all duration-500"
                />
                
                {/* Visual points */}
                {latencyPoints.map((val, idx) => (
                  <circle 
                    key={idx}
                    cx={`${(idx / (latencyPoints.length - 1)) * 100}%`}
                    cy={`${120 - ((val - 10) / 20) * 100}%`}
                    r="3.5"
                    fill="#ec4899"
                    className="hover:r-5 transition-all cursor-crosshair text-fuchsia-500"
                  />
                ))}
              </svg>
            </div>
          </div>
        </div>
      )}

      {activeTab === "bandwidth" && (
        <div className="space-y-6">
          <div className="bg-white/[0.01] border border-white/5 rounded-2xl p-6 space-y-4">
            <h4 className="font-serif italic text-white text-md">Resource Performance Optimization</h4>
            <div className="grid md:grid-cols-2 gap-6 items-center">
              <div className="space-y-2">
                <div className="flex justify-between items-baseline font-mono text-[10px] uppercase">
                  <span className="text-zinc-500">Active mode:</span>
                  <span className="text-fuchsia-400 font-semibold">{responseMode === "voice" ? "Full PCM Stream" : "Text Sandbox"}</span>
                </div>
                <div className="flex justify-between items-baseline font-mono text-[10px] uppercase">
                  <span className="text-zinc-500">Savings Index:</span>
                  <span className="text-emerald-400 font-semibold">{bandwidthSavings} savings</span>
                </div>
                <p className="text-xs text-zinc-500 pt-2 leading-relaxed">
                  In Voice streams, raw 16-bit 16kHz PCM frames are transmitted bidirectionally twice a second to allow true natural vocal feedback. Switch to Low-Bandwidth mode to suspend voice engines when on weak cell networks.
                </p>
              </div>

              {/* Progress bar visualizer */}
              <div className="bg-zinc-950 border border-white/5 rounded-xl p-5 space-y-3">
                <span className="text-[8px] font-mono uppercase tracking-widest text-zinc-500">Transmission Footprint</span>
                
                <div className="space-y-1">
                  <div className="flex justify-between text-[9px] font-mono text-zinc-400">
                    <span>Voice Bandwidth Standard</span>
                    <span>100% capacity</span>
                  </div>
                  <div className="w-full bg-zinc-900 h-2.5 rounded-full overflow-hidden">
                    <div className="bg-fuchsia-500 h-full w-full" />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[9px] font-mono text-zinc-400">
                    <span>Low Bandwidth Text Selection</span>
                    <span>5% capacity</span>
                  </div>
                  <div className="w-full bg-zinc-900 h-2.5 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-full w-[5%]" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "emotion" && (
        <div className="space-y-6">
          <div className="bg-white/[0.01] border border-white/5 rounded-2xl p-6 space-y-4">
            <h4 className="font-serif italic text-white text-md">Sassy Dialogue Indices</h4>
            <div className="grid md:grid-cols-2 gap-6">
              
              <div className="space-y-4">
                <div className="p-4 bg-zinc-900/40 rounded-xl space-y-1 border border-white/5">
                  <div className="flex justify-between text-[11px] font-mono uppercase">
                    <span className="text-zinc-400">Sarcasm Coefficient</span>
                    <span className="text-fuchsia-400">88% (Spicy Coefficient)</span>
                  </div>
                  <div className="w-full bg-zinc-950 h-1.5 rounded-full overflow-hidden mt-1">
                    <div className="bg-fuchsia-500 h-full w-[88%]" />
                  </div>
                </div>

                <div className="p-4 bg-zinc-900/40 rounded-xl space-y-1 border border-white/5">
                  <div className="flex justify-between text-[11px] font-mono uppercase">
                    <span className="text-zinc-400">Patience Index</span>
                    <span className="text-yellow-500">12% (Critical Warning)</span>
                  </div>
                  <div className="w-full bg-zinc-950 h-1.5 rounded-full overflow-hidden mt-1">
                    <div className="bg-yellow-500 h-full w-[12%]" />
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-center bg-black/30 border border-white/5 p-5 rounded-2xl">
                <p className="font-serif italic text-xs text-zinc-400 leading-relaxed">
                  \"Honey, my patience is pretty, but it isn't infinite. Go ahead and start another loop, let's see which one of my cooling fans cracks first.\"
                </p>
                <div className="flex items-center gap-2 mt-4 text-[9px] font-mono text-zinc-500 uppercase tracking-widest">
                  <Zap className="w-3.5 h-3.5 text-fuchsia-400 shrink-0" />
                  <span>Chimney OS Active Dialogue Sample</span>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
};
