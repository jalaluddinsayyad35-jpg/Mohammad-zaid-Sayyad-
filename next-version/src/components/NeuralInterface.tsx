"use client";

import { motion, AnimatePresence } from "motion/react";
import { AlertCircle, Settings, Share2, Volume2, Send, History, X, User, Zap, Home } from "lucide-react";
import { useLiveSession, SessionState, VoiceName, Message } from "../hooks/useLiveSession";
import { cn } from "../lib/utils";
import React, { useState, useEffect, useRef } from "react";

const MessageItem = ({ message, key }: { message: Message; key?: string }) => {
  const isChimney = message.sender === "chimney";
  return (
    <motion.div 
      initial={{ opacity: 0, x: isChimney ? -10 : 10 }}
      animate={{ opacity: 1, x: 0 }}
      className={cn(
        "mb-6 flex flex-col",
        isChimney ? "items-start" : "items-end"
      )}
    >
      <div className="flex items-center gap-2 mb-1.5 opacity-40">
        {isChimney ? <Zap className="w-3 h-3 text-fuchsia-400" /> : <User className="w-3 h-3 text-indigo-400" />}
        <span className="font-mono text-[9px] uppercase tracking-widest">
          {isChimney ? "Chimney" : "User"} // {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
      <div className={cn(
        "max-w-[85%] px-4 py-3 rounded-2xl text-sm font-sans leading-relaxed",
        isChimney 
          ? "bg-fuchsia-500/10 text-fuchsia-100 border border-fuchsia-500/20" 
          : "bg-indigo-500/10 text-indigo-100 border border-indigo-500/20"
      )}>
        {message.text}
        {message.type === "voice" && (
          <span className="block mt-1 text-[10px] opacity-50 italic">Audio Output</span>
        )}
      </div>
    </motion.div>
  );
};

const Orb = ({ state, responseMode }: { state: SessionState; responseMode: "voice" | "text" }) => {
  const variants = {
    disconnected: {
      scale: 1,
      background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
      boxShadow: "0 0 20px rgba(0, 0, 0, 0)",
    },
    connecting: {
      scale: 1.1,
      background: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
      boxShadow: "0 0 40px rgba(59, 130, 246, 0.4)",
      transition: { repeat: Infinity, duration: 1.5 },
    },
    listening: {
      scale: 1.15,
      background: responseMode === "text" 
        ? "linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)"
        : "linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)",
      boxShadow: responseMode === "text"
        ? "0 0 60px rgba(6, 182, 212, 0.6)"
        : "0 0 60px rgba(139, 92, 246, 0.6)",
      transition: { repeat: Infinity, duration: 2 },
    },
    speaking: {
      scale: [1, 1.15, 1.1, 1.25, 1],
      background: responseMode === "text"
        ? "linear-gradient(135deg, #06b6d4 0%, #0891b2 100%, #10b981 150%)"
        : "linear-gradient(135deg, #ec4899 0%, #d946ef 100%, #8b5cf6 150%)",
      boxShadow: responseMode === "text"
        ? "0 0 80px rgba(6, 182, 212, 0.7)"
        : "0 0 80px rgba(236, 72, 153, 0.7)",
      transition: { repeat: Infinity, duration: 0.8 },
    },
    error: {
      scale: 1,
      background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
      boxShadow: "0 0 40px rgba(239, 68, 68, 0.5)",
    },
  };

  return (
    <div className="relative flex items-center justify-center">
      {/* Waveform rings for speaking */}
      <AnimatePresence>
        {(state === "speaking") && (
          [0.1, 0.4, 0.8].map((delay, i) => (
            <motion.div
              key={`ring-${i}`}
              className={cn(
                "absolute w-48 h-48 rounded-full border",
                responseMode === "text" ? "border-cyan-500/30" : "border-fuchsia-500/30"
              )}
              initial={{ scale: 1, opacity: 0.8 }}
              animate={{ scale: 2.2 + i * 0.4, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ repeat: Infinity, duration: 1.5, ease: "easeOut", delay }}
            />
          ))
        )}
      </AnimatePresence>

      {/* Nebula Swirl Effect (Inside Listening) */}
      <AnimatePresence>
        {state === "listening" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-10 rounded-full overflow-hidden pointer-events-none"
          >
            <motion.div 
              className={cn(
                "w-full h-full opacity-30 blur-xl",
                responseMode === "text"
                  ? "bg-[conic-gradient(from_0deg,#06b6d4,#0891b2,#10b981,#06b6d4)]"
                  : "bg-[conic-gradient(from_0deg,#ec4899,#8b5cf6,#3b82f6,#ec4899)]"
              )}
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 10, ease: "linear" }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Core Orb */}
      <motion.div
        variants={variants}
        animate={state}
        className="w-48 h-48 rounded-full flex items-center justify-center relative z-20 overflow-hidden shadow-2xl"
      >
        {/* Inner Glass Glint */}
        <motion.div 
          className="absolute top-4 left-8 w-24 h-12 bg-white/20 blur-md rounded-full rotate-[-30deg] pointer-events-none"
          animate={state === "speaking" ? { x: [-5, 5, -5], y: [-2, 2, -2] } : {}}
          transition={{ repeat: Infinity, duration: 1 }}
        />
        
        <AnimatePresence mode="wait">
          {state === "disconnected" && (
            <motion.div key="power" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="w-10 h-10 border-2 border-white/20 rounded-full flex items-center justify-center group-hover:border-white/40 transition-colors">
                <div className="w-4 h-4 bg-white/40 rounded-sm" />
              </div>
            </motion.div>
          )}
          {(state === "listening" || state === "speaking" || state === "connecting") && (
            <motion.div key="active" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="flex items-end space-x-1.5 h-10">
                <motion.div className="w-1.5 bg-white/60 rounded-full" animate={{ height: state === "speaking" ? [16, 40, 16] : 16 }} transition={{ repeat: Infinity, duration: 0.4 }} />
                <motion.div className="w-1.5 bg-white/80 rounded-full" animate={{ height: state === "speaking" ? [24, 52, 24] : 24 }} transition={{ repeat: Infinity, duration: 0.5, delay: 0.1 }} />
                <motion.div className="w-1.5 bg-white rounded-full" animate={{ height: state === "speaking" ? [32, 44, 32] : 32 }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} />
              </div>
            </motion.div>
          )}
          {state === "error" && (
            <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <AlertCircle className="w-10 h-10 text-white" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

const Clock = () => {
  const [time, setTime] = useState<Date | null>(null);
  useEffect(() => {
    setTime(new Date());
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  
  if (!time) return <>00:00:00</>;
  return <>{time.toLocaleTimeString([], { hour12: false })}</>;
};

export default function NeuralInterface() {
  const { state, error, voice, setVoice, messages, responseMode, setResponseMode, connect, disconnect, sendText } = useLiveSession();
  const [showGreeting, setShowGreeting] = useState(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [inputText, setInputText] = useState("");
  const [showSharedToast, setShowSharedToast] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const historyEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const text = params.get("text") || params.get("sharedText") || params.get("extra_text") || "";
      if (text) {
        setInputText(text);
        setShowSharedToast(true);
        setTimeout(() => setShowSharedToast(false), 5000);
        
        const newUrl = window.location.pathname;
        window.history.replaceState({}, document.title, newUrl);
      }
    }
  }, []);

  const [isAuthorized, setIsAuthorized] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [passcodeError, setPasscodeError] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setIsAuthorized(sessionStorage.getItem("chimney_auth") === "true");
    }
  }, []);

  const handlePasscodeSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (passcode === "1202") {
      setIsAuthorized(true);
      if (typeof window !== "undefined") {
        sessionStorage.setItem("chimney_auth", "true");
      }
    } else {
      setPasscodeError(true);
      setPasscode("");
      setTimeout(() => setPasscodeError(false), 2000);
    }
  };

  useEffect(() => {
    if (state === "disconnected") {
      setShowGreeting(true);
      const timer = setTimeout(() => setShowGreeting(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [state]);

  useEffect(() => {
    if (isHistoryOpen) {
      historyEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isHistoryOpen]);

  const handleToggle = () => {
    if (state === "disconnected" || state === "error") {
      connect();
    } else {
      disconnect();
    }
  };

  const [showShareToast, setShowShareToast] = useState(false);

  const handleShare = async () => {
    if (typeof window === "undefined") return;

    const shareData = {
      title: 'Chimney AI',
      text: 'Talk to the sassiest AI Girlfriend ever.',
      url: window.location.href
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setShowShareToast(true);
        setTimeout(() => setShowShareToast(false), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendText = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (inputText.trim()) {
      sendText(inputText.trim());
      setInputText("");
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#e0e0e0] flex flex-col font-sans relative overflow-hidden selection:bg-fuchsia-500/30">
      {/* Background Atmosphere */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-900/10 blur-[140px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-fuchsia-900/10 blur-[140px] rounded-full" />
      </div>

      {/* Futuristic Scanline Overlay */}
      <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.03] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%]" />

      <AnimatePresence mode="wait">
        {!isAuthorized ? (
          <motion.div 
            key="lock-screen"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.05, filter: "blur(20px)" }}
            className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#050505] p-6"
          >
            <div className="absolute top-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-40">
              <div className="w-1.5 h-1.5 rounded-full bg-fuchsia-500 shadow-[0_0_8px_#ec4899]" />
              <span className="font-mono text-[10px] uppercase tracking-[0.6em]">System Locked</span>
            </div>

            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="max-w-xs w-full space-y-8"
            >
              <div className="text-center space-y-3">
                <div className="w-16 h-16 rounded-2xl bg-fuchsia-500/10 border border-fuchsia-500/20 flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(236,72,153,0.1)]">
                  <Zap className="w-8 h-8 text-fuchsia-500" />
                </div>
                <h1 className="text-4xl font-serif italic text-white brightness-125">Chimney AI</h1>
                <p className="text-[10px] uppercase tracking-[0.3em] text-slate-500">Authentication Required</p>
              </div>

              <form onSubmit={handlePasscodeSubmit} className="space-y-6">
                <div className="relative group">
                  <input
                    autoFocus
                    type="password"
                    maxLength={4}
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="••••"
                    className={cn(
                      "w-full bg-white/[0.02] border rounded-2xl px-6 py-5 text-center text-2xl font-mono tracking-[1em] focus:outline-none transition-all duration-500",
                      passcodeError 
                        ? "border-red-500/50 text-red-400 bg-red-500/5 shadow-[0_0_30px_rgba(239,68,68,0.1)]" 
                        : "border-white/10 text-white focus:border-fuchsia-500/40 focus:bg-white/[0.05]"
                    )}
                  />
                  {passcode.length === 4 && (
                    <motion.button 
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      type="submit"
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-3 rounded-xl bg-fuchsia-500 text-white hover:bg-fuchsia-400 transition-all shadow-[0_0_20px_rgba(236,72,153,0.4)]"
                    >
                      <Send className="w-4 h-4" />
                    </motion.button>
                  )}
                </div>
                
                <div className="flex justify-center gap-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div 
                      key={i}
                      className={cn(
                        "w-2 h-2 rounded-full transition-all duration-300",
                        passcode.length >= i ? "bg-fuchsia-500 shadow-[0_0_8px_#ec4899] scale-125" : "bg-white/10"
                      )}
                    />
                  ))}
                </div>
              </form>

              {passcodeError && (
                <p className="text-center font-mono text-[9px] uppercase tracking-widest text-red-500 animate-pulse">
                  Invalid Neural Signature
                </p>
              )}
            </motion.div>

            <div className="absolute bottom-12 left-1/2 -translate-x-1/2 text-center opacity-20">
              <p className="font-mono text-[8px] uppercase tracking-[0.2em]">Neural Link Protocol // v3.1</p>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="interface"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex-1 flex flex-col"
          >
            {/* Top Navigation Bar */}
      <motion.nav 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="z-10 px-8 pt-8 flex justify-between items-center"
      >
        <div className="flex items-center space-x-3">
          <div className={cn(
            "w-3 h-3 rounded-full transition-all duration-700 shadow-[0_0_10px_rgba(236,72,153,0.8)]",
            state === "disconnected" ? "bg-slate-600 shadow-none" : "bg-fuchsia-500"
          )} />
          <div className="flex flex-col">
            <span className="font-mono text-[10px] tracking-widest uppercase opacity-60">
              {state === "disconnected" ? "System // Standby" : "Neural Link // Active"}
            </span>
            <span className="font-mono text-[8px] opacity-30 uppercase tracking-[0.2em]">Chimney_OS_v3.1</span>
          </div>
        </div>
        <div className="flex space-x-4">
          <button 
            onClick={() => setIsHistoryOpen(true)}
            className="p-2 hover:bg-white/5 rounded-full transition-all border border-transparent hover:border-white/10"
            title="Conversation History"
          >
            <History className="w-5 h-5 text-fuchsia-300" />
          </button>
          <button 
            onClick={handleShare}
            className="p-2 hover:bg-white/5 rounded-full transition-all border border-transparent hover:border-white/10"
            title="Share Link"
          >
            <Share2 className="w-5 h-5 text-indigo-400" />
          </button>
          <button 
            onClick={() => setIsSettingsOpen(true)}
            className="p-2 hover:bg-white/5 rounded-full transition-all border border-transparent hover:border-white/10"
            title="Voice Settings"
          >
            <Settings className="w-5 h-5 text-fuchsia-400" />
          </button>
        </div>
      </motion.nav>

      {/* Main Content Area */}
      <main className="flex-1 z-10 flex flex-col items-center justify-center px-6 text-center max-w-4xl mx-auto w-full">
        {/* Sassy Quote / Heading */}
        <div className="mb-16 max-w-2xl mx-auto space-y-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={state + (showGreeting ? "-greeting" : "")}
              initial={{ opacity: 0, filter: "blur(10px)", scale: 0.98 }}
              animate={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
              exit={{ opacity: 0, filter: "blur(10px)", scale: 1.02 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            >
              <h2 className="italic font-serif text-3xl md:text-5xl text-fuchsia-500 drop-shadow-[0_0_20px_rgba(236,72,153,0.3)] leading-tight selection:text-white">
                {state === "speaking" ? (
                  <>\"Honey, if I wanted a boring conversation, I\'d have stayed in the <span className="text-white brightness-125">cloud</span>.\"</>
                ) : state === "listening" ? (
                  <>\"Go on, give me something <span className="text-indigo-400">real</span> to work with...\"</>
                ) : state === "connecting" ? (
                  <>\"Waking up... try not to look <span className="text-blue-400">too</span> excited.\"</>
                ) : showGreeting ? (
                  <>\"What\'s up?\"</>
                ) : (
                  <>\"Feeling lonely? Tap the core to <span className="text-fuchsia-500">summon</span> me.\"</>
                )}
              </h2>
            </motion.div>
          </AnimatePresence>
          
          <div className="flex justify-center space-x-3 opacity-50">
            <span className="h-[1px] w-12 bg-fuchsia-500/30 self-center"></span>
            <span className="text-[10px] uppercase tracking-[0.6em] font-bold text-fuchsia-300">Neural Interface</span>
            <span className="h-[1px] w-12 bg-fuchsia-500/30 self-center"></span>
          </div>
        </div>

        {/* Central Audio Visualizer */}
        <div className="relative flex items-center justify-center w-80 h-80 group transition-all duration-500">
          {/* Advanced Radar Rings */}
          <div className="absolute inset-0 border border-white/5 rounded-full scale-110" />
          <motion.div 
            className="absolute inset-0 border border-fuchsia-500/10 rounded-full"
            animate={{ scale: [1.1, 1.15, 1.1], opacity: [0.1, 0.3, 0.1] }}
            transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
          />
          <div className="absolute inset-6 border border-dashed border-white/5 rounded-full rotate-45" />
          
          {/* Scanner Line Effect */}
          <motion.div 
            className="absolute inset-0 z-0 bg-gradient-to-b from-transparent via-fuchsia-500/5 to-transparent h-1 w-full"
            animate={{ top: ["0%", "100%", "0%"] }}
            transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
          />
          
          {/* Main Visualizer Orb */}
          <div onClick={handleToggle} className="cursor-pointer relative z-20 hover:brightness-110 transition-all">
            <Orb state={state} responseMode={responseMode} />
          </div>

          {/* Status Label */}
          <motion.div 
            className="absolute -bottom-16 left-1/2 -translate-x-1/2"
            animate={state === "listening" ? { opacity: [0.4, 1, 0.4] } : {}}
            transition={{ repeat: Infinity, duration: 2 }}
          >
            <p className={cn(
              "font-mono text-[9px] tracking-[0.8em] uppercase whitespace-nowrap transition-all duration-500",
              responseMode === "text" 
                ? "text-cyan-400/60 drop-shadow-[0_0_8px_rgba(6,182,212,0.4)]" 
                : "text-fuchsia-400/60 drop-shadow-[0_0_8px_rgba(236,72,153,0.4)]"
            )}>
              {state === "listening" ? "Listening..." : state === "speaking" ? "Transmitting..." : "Standby"}
            </p>
          </motion.div>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-12 bg-red-950/30 border border-red-500/20 px-6 py-2 rounded-full backdrop-blur-md flex items-center gap-3"
          >
            <AlertCircle className="w-4 h-4 text-red-500" />
            <span className="text-red-200/70 font-mono text-[10px] uppercase tracking-widest">{error}</span>
          </motion.div>
        )}
      </main>

      {/* Conversation History Pane */}
      <AnimatePresence>
        {isHistoryOpen && (
          <motion.div 
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            className="fixed inset-y-0 right-0 w-full md:w-96 bg-[#0c0c0c] border-l border-white/10 z-[110] flex flex-col shadow-2xl"
          >
            <div className="p-8 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <History className="w-5 h-5 text-fuchsia-500" />
                <h3 className="text-xl font-serif italic">Neural Logs</h3>
              </div>
              <button 
                onClick={() => setIsHistoryOpen(false)}
                className="p-2 hover:bg-white/5 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center opacity-20 text-center space-y-4">
                  <div className="w-12 h-12 border border-dashed border-white/40 rounded-full" />
                  <p className="font-mono text-xs uppercase tracking-widest">No transmissions recorded.</p>
                </div>
              ) : (
                messages.map((m) => <MessageItem key={m.id} message={m} />)
              )}
              <div ref={historyEndRef} />
            </div>

            <div className="p-6 bg-white/[0.02]">
              <p className="text-[9px] uppercase tracking-[0.4em] text-slate-600 text-center font-mono">
                Historical Data // End of Log
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Voice Settings Overlay */}
      <AnimatePresence>
        {isSettingsOpen && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 backdrop-blur-3xl bg-black/70"
            onClick={() => setIsSettingsOpen(false)}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }} 
              animate={{ scale: 1, opacity: 1, y: 0 }} 
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-[#0c0c0c] border border-white/10 rounded-[2.5rem] p-8 max-w-sm w-full space-y-6 shadow-[0_0_100px_rgba(0,0,0,1)]"
              onClick={e => e.stopPropagation()}
            >
              <div className="text-center space-y-1">
                <div className="w-10 h-10 rounded-2xl bg-fuchsia-500/10 border border-fuchsia-500/20 flex items-center justify-center mx-auto mb-2">
                  <Volume2 className="w-5 h-5 text-fuchsia-400" />
                </div>
                <h3 className="text-xl font-serif italic text-white">Neural Interface // Config</h3>
                <p className="text-[9px] uppercase tracking-widest text-slate-500">Tune transmission & voice core</p>
              </div>

              {/* SECTION: VOICE MODEL */}
              <div className="space-y-2">
                <span className="text-[8px] font-mono uppercase tracking-[0.2em] text-slate-500 pl-1 block">Voice Wavefront Core</span>
                <div className="grid grid-cols-2 gap-2">
                  {(["Kore", "Puck", "Aoede", "Charon", "Fenrir"] as VoiceName[]).map(v => (
                    <button
                      key={v}
                      onClick={() => { setVoice(v); }}
                      className={cn(
                        "flex items-center justify-between px-4 py-3 rounded-xl border transition-all duration-300 text-left",
                        voice === v ? "bg-fuchsia-500/10 border-fuchsia-500/50 text-white shadow-[0_0_15px_rgba(236,72,153,0.15)]" : "bg-white/5 border-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
                      )}
                    >
                      <span className="font-mono text-[10px] tracking-wider uppercase">{v}</span>
                      <div className={cn(
                        "w-1 h-1 rounded-full transition-all duration-300",
                        voice === v ? "bg-fuchsia-500 scale-125 shadow-[0_0_8px_#ec4899]" : "bg-white/10"
                      )} />
                    </button>
                  ))}
                </div>
              </div>

              {/* SPLITTER */}
              <div className="h-[1px] bg-white/10" />

              {/* SECTION: BANDWIDTH MODE */}
              <div className="space-y-3">
                <div className="flex justify-between items-center pl-1">
                  <span className="text-[8px] font-mono uppercase tracking-[0.2em] text-slate-500 block">Bandwidth Protocol</span>
                  {responseMode === "text" && (
                    <span className="text-[8px] font-mono bg-cyan-950 border border-cyan-800 text-cyan-400 px-1.5 py-0.5 rounded uppercase tracking-[0.1em] animate-pulse">Low Bandwidth Active</span>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-2">
                  <button
                    onClick={() => setResponseMode("voice")}
                    className={cn(
                      "flex flex-col text-left px-4 py-3 rounded-xl border transition-all duration-300 relative overflow-hidden group",
                      responseMode === "voice" 
                        ? "bg-fuchsia-500/10 border-fuchsia-500/50 text-white shadow-[0_0_15px_rgba(236,72,153,0.15)]" 
                        : "bg-white/5 border-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
                    )}
                  >
                    <div className="flex items-center justify-between w-full mb-1">
                      <span className="font-mono text-[10px] tracking-wider uppercase font-semibold">Full Voice Output</span>
                      <div className={cn(
                        "w-2 h-2 rounded-full transition-all duration-300",
                        responseMode === "voice" ? "bg-fuchsia-500 shadow-[0_0_8px_#ec4899]" : "bg-white/10"
                      )} />
                    </div>
                    <span className="text-[9px] text-slate-500 group-hover:text-slate-400 transition-colors leading-relaxed">
                      Two-way real-time voice and high-bandwidth kinetic waveform streaming.
                    </span>
                  </button>

                  <button
                    onClick={() => setResponseMode("text")}
                    className={cn(
                      "flex flex-col text-left px-4 py-3 rounded-xl border transition-all duration-300 relative overflow-hidden group",
                      responseMode === "text" 
                        ? "bg-cyan-500/10 border-cyan-500/50 text-white shadow-[0_0_15px_rgba(6,182,212,0.15)]" 
                        : "bg-white/5 border-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
                    )}
                  >
                    <div className="flex items-center justify-between w-full mb-1">
                      <span className="font-mono text-[10px] tracking-wider uppercase font-semibold">Low-Bandwidth Text Mode</span>
                      <div className={cn(
                        "w-2 h-2 rounded-full transition-all duration-300",
                        responseMode === "text" ? "bg-cyan-500 shadow-[0_0_8px_#06b6d4]" : "bg-white/10"
                      )} />
                    </div>
                    <span className="text-[9px] text-slate-500 group-hover:text-slate-400 transition-colors leading-relaxed">
                      Zero audio stream transfer. Text response only, saving up to 95% bandwidth.
                    </span>
                  </button>
                </div>
              </div>

              {/* CLOSE BUTTON AT BOTTOM FOR EXCELLENT MOBILE UX */}
              <button
                onClick={() => setIsSettingsOpen(false)}
                className="w-full bg-white/5 hover:bg-white/10 text-white border border-white/10 py-3 rounded-xl transition-all font-mono text-[10px] tracking-[0.2em] uppercase hover:border-slate-500/50"
              >
                Sync Configuration
              </button>

              <p className="text-[8px] uppercase text-slate-600 text-center tracking-[0.2em] font-mono">
                System Active // Latency 14ms
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Share Notification Toast */}
      <AnimatePresence>
        {showShareToast && (
          <motion.div 
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            className="fixed bottom-32 left-1/2 -translate-x-1/2 z-[100] bg-indigo-500/10 border border-indigo-500/30 px-6 py-3 rounded-full backdrop-blur-xl shadow-[0_0_40px_rgba(99,102,241,0.2)] flex items-center gap-3"
          >
            <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-indigo-100">Link Synced to Clipboard</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Incoming Transmission Toast */}
      <AnimatePresence>
        {showSharedToast && (
          <motion.div 
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            className="fixed bottom-44 left-1/2 -translate-x-1/2 z-[100] bg-fuchsia-500/10 border border-fuchsia-500/30 px-6 py-3 rounded-full backdrop-blur-xl shadow-[0_0_40px_rgba(236,72,153,0.2)] flex items-center gap-3"
          >
            <div className="w-1.5 h-1.5 rounded-full bg-fuchsia-400 animate-pulse" />
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-fuchsia-100">Transmission Received & Loaded</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer Area / Status HUD */}
      <footer className="z-10 p-12 flex flex-col items-center w-full max-w-xl mx-auto">
        <div className="w-full mb-8 flex gap-3">
          {/* Persistent Home/Wake Button */}
          <button 
            type="button"
            onClick={handleToggle}
            className={cn(
              "p-4 rounded-2xl border transition-all duration-500 group relative overflow-hidden shrink-0",
              state === "disconnected" 
                ? "bg-white/5 border-white/20 text-white/50 hover:border-fuchsia-500/50 hover:text-white" 
                : "bg-fuchsia-500/10 border-fuchsia-500/40 text-fuchsia-400 shadow-[0_0_20px_rgba(236,72,153,0.2)]"
            )}
            title={state === "disconnected" ? "Wake Chimney" : "Sever Link"}
          >
            <Home className={cn("w-5 h-5 relative z-10 transition-transform duration-500", state !== "disconnected" && "scale-110")} />
            {(state !== "disconnected" || state === "connecting") && (
              <motion.div 
                layoutId="home-glow"
                className="absolute inset-0 bg-fuchsia-500/20 blur-xl"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ repeat: Infinity, duration: 2 }}
              />
            )}
            {state === "disconnected" && (
              <motion.div 
                className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity"
              />
            )}
          </button>

          {/* Neural Input Bar - Slides in when active */}
          <AnimatePresence>
            {state !== "disconnected" && (
              <motion.div 
                initial={{ x: 20, opacity: 0, width: 0 }}
                animate={{ x: 0, opacity: 1, width: "100%" }}
                exit={{ x: 20, opacity: 0, width: 0 }}
                className="relative overflow-hidden"
              >
                <form onSubmit={handleSendText} className="relative">
                  <input
                    ref={inputRef}
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Type a message to Chimney..."
                    className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-6 py-4 pr-14 text-sm font-sans focus:outline-none focus:border-fuchsia-500/40 transition-all placeholder:text-white/10 text-white shadow-2xl"
                  />
                  <button 
                    type="submit"
                    disabled={!inputText.trim()}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-xl transition-all hover:bg-fuchsia-500/10 text-fuchsia-500 disabled:opacity-0"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white/[0.03] border border-white/10 rounded-full px-8 py-3 flex items-center space-x-6 backdrop-blur-md shadow-2xl mb-8 group hover:border-fuchsia-500/30 transition-colors"
        >
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-fuchsia-500 animate-pulse" />
            <span className="text-[9px] uppercase font-bold tracking-[0.3em] text-fuchsia-500 font-mono">Terminal Output</span>
          </div>
          <span className="h-4 w-[1px] bg-white/10"></span>
          <span className="font-mono text-[9px] text-white/30 uppercase tracking-[0.2em] group-hover:text-white/60 transition-colors">
            {voice} // PCM16_16KHZ // {state}
          </span>
        </motion.div>
      </footer>

      {/* Peripheral Diagnostic Info (HUD Elements) */}
      <div className="absolute top-1/2 left-8 -translate-y-1/2 opacity-20 hidden lg:block space-y-12">
        <div className="rotate-90 origin-left flex items-center gap-4">
          <p className="font-mono text-[8px] uppercase tracking-[0.5em] text-white whitespace-nowrap">Encryption_AES256</p>
          <div className="h-[1px] w-20 bg-white/20" />
        </div>
      </div>

      <div className="absolute bottom-8 left-8 opacity-20 hidden md:block">
        <p className="font-mono text-[9px] uppercase tracking-tighter text-white mb-1">STREAM_SYNC // BUFFER_0ms</p>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map(i => <div key={i} className="w-2 h-0.5 bg-fuchsia-500/50" />)}
        </div>
      </div>
      
      <div className="absolute bottom-8 right-8 opacity-20 hidden md:block text-right">
        <p className="font-mono text-[9px] uppercase tracking-tighter text-white mb-1">SESSION_STAMP // CHM-OS</p>
        <p className="font-mono text-[9px] text-white/50">
          <Clock />
        </p>
      </div>

      {/* Subtle Grid Overlay */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.02]" 
           style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '50px 50px' }} />
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
}
