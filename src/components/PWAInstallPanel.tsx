import React from "react";
import { motion } from "motion/react";
import { Download, Smartphone, ArrowUpFromLine, Sparkles, Check } from "lucide-react";

interface PWAInstallPanelProps {
  isStandalone: boolean;
  isIOS: boolean;
  deferredPrompt: any;
  onInstall: () => void;
}

export const PWAInstallPanel: React.FC<PWAInstallPanelProps> = ({
  isStandalone,
  isIOS,
  deferredPrompt,
  onInstall,
}) => {
  return (
    <div className="bg-[#0b0c10]/40 border border-white/5 rounded-2xl p-4.5 space-y-4">
      {/* Header Signal */}
      <div className="flex items-center justify-between">
        <span className="text-[8px] font-mono uppercase tracking-[0.25em] text-zinc-500 flex items-center gap-1.5">
          <span className={`w-1.5 h-1.5 rounded-full ${isStandalone ? 'bg-emerald-500 animate-pulse' : 'bg-fuchsia-500 animate-pulse'}`} />
          Chimney Link Gateway
        </span>
        <span className="font-mono text-[7px] text-zinc-600 tracking-wider">SECURE-PORTAL // PWA</span>
      </div>

      {isStandalone ? (
        /* Standalone App mode active state */
        <div className="space-y-2.5 text-center py-2">
          <div className="w-9 h-9 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto">
            <Check className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="space-y-1">
            <h4 className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400">
              Standalone Link Secured
            </h4>
            <p className="text-[8.5px] text-zinc-500 leading-normal max-w-[240px] mx-auto font-mono">
              Running inside full-screen home screen wrapper. Sandbox permissions and streaming parameters are fully optimized.
            </p>
          </div>
        </div>
      ) : (
        /* Needs Installation states */
        <div className="space-y-3.5">
          <div className="space-y-1">
            <h4 className="text-[10.5px] font-serif italic text-white leading-tight">Install Custom Home Shell</h4>
            <p className="text-[8.5px] text-zinc-500 leading-normal font-mono">
              Add Chimney AI to your home screen to experience zero-latency WebRTC streams, persistent auth, and smooth immersive layouts.
            </p>
          </div>

          {deferredPrompt ? (
            /* Chrome / Android standard installable prompt */
            <button
              onClick={onInstall}
              className="w-full bg-gradient-to-r from-fuchsia-600 to-indigo-600 hover:from-fuchsia-500 hover:to-indigo-500 text-white py-3 rounded-xl font-mono text-[9px] font-bold uppercase tracking-widest transition-all duration-300 flex items-center justify-center gap-2 shadow-[0_4px_15px_rgba(236,72,153,0.15)] relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
              <Download className="w-3.5 h-3.5 animate-bounce" />
              Upgrade to Home Screen
            </button>
          ) : isIOS ? (
            /* iOS Safari visual manual walkthrough instructions */
            <div className="space-y-2.5 bg-black/40 border border-white/[0.03] p-3 rounded-xl font-mono">
              <span className="text-[7.5px] font-mono text-fuchsia-400 uppercase tracking-widest block mb-1">
                Safari Connection Flow:
              </span>
              <div className="space-y-2">
                <div className="flex items-start gap-2.5 text-[8px] text-zinc-400 leading-relaxed">
                  <div className="w-4 h-4 rounded-full bg-white/5 flex items-center justify-center font-bold text-white shrink-0">
                    <ArrowUpFromLine className="w-2.5 h-2.5 text-zinc-300" />
                  </div>
                  <div>
                    Tap the <strong className="text-zinc-200">Share</strong> signal icon (with upward transmission arrow) in your viewport toolbar.
                  </div>
                </div>
                <div className="flex items-start gap-2.5 text-[8px] text-zinc-400 leading-relaxed">
                  <div className="w-4 h-4 rounded-full bg-white/5 flex items-center justify-center font-bold text-white shrink-0">
                    1
                  </div>
                  <div>
                    Scroll down then choose <strong className="text-fuchsia-400 font-bold uppercase tracking-widest">"Add to Home Screen"</strong> element.
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Desktop Chrome but no event or other browser guidance */
            <div className="space-y-2 bg-black/40 border border-white/[0.03] p-3 rounded-xl font-mono">
              <span className="text-[7.5px] font-mono text-indigo-400 uppercase tracking-widest block mb-1">
                Browser Sync Hook:
              </span>
              <p className="text-[8px] text-zinc-400 leading-relaxed">
                Open your browser's option menu (usually the <strong>⋮</strong> icon in the address bar or upper-right toolbar) and select <strong className="text-zinc-200">"Install Chimney AI"</strong> or <strong className="text-zinc-200">"Add to Home Screen"</strong> to run as a native desktop web app.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
