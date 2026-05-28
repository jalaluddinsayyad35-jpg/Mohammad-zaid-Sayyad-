/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { AlertCircle, Settings, Share2, Volume2, Send, History, X, User, Zap, Home, Brain, Activity, Compass, LogOut, Check, Sparkles, Smartphone, BarChart3, HelpCircle, Download, ArrowUpFromLine } from "lucide-react";
import { useLiveSession, SessionState, VoiceName, Message } from "./hooks/useLiveSession";
import { cn } from "./lib/utils";
import { isRealFirebase, auth } from "./lib/firebase";
import { signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged, User as FirebaseUser } from "firebase/auth";

// Capacitor native plugin hooks for Play Store experience
import { App as CapacitorApp } from "@capacitor/app";
import { StatusBar, Style } from "@capacitor/status-bar";

// Import custom startup modules
import { LandingPage } from "./components/LandingPage";
import { AnalyticsPanel } from "./components/AnalyticsPanel";
import { MemoryCoreManager } from "./components/MemoryCoreManager";
import { PWAInstallPanel } from "./components/PWAInstallPanel";
import { translations as allTranslations } from "./lib/translations";

// Message Item component for Chat Logs
const MessageItem = ({ message }: { message: Message; key?: string }) => {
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
          ? "bg-fuchsia-500/10 text-fuchsia-100 border border-fuchsia-500/20 shadow-[0_0_15px_rgba(236,72,153,0.03)]" 
          : "bg-indigo-500/10 text-indigo-100 border border-indigo-500/20"
      )}>
        {message.text}
        {message.type === "voice" && (
          <span className="block mt-1 text-[10px] opacity-50 italic font-mono">Audio wave signal</span>
        )}
      </div>
    </motion.div>
  );
};

// Core Interactive Breathing visualizer Orb
const Orb = ({ state, responseMode }: { state: SessionState; responseMode: "voice" | "text" }) => {
  const variants = {
    disconnected: {
      scale: 1,
      background: "linear-gradient(135deg, #18181b 0%, #09090b 100%)",
      boxShadow: "0 0 20px rgba(0, 0, 0, 0)",
    },
    connecting: {
      scale: 1.1,
      background: "linear-gradient(135deg, #4f46e5 0%, #312e81 100%)",
      boxShadow: "0 0 40px rgba(79, 70, 229, 0.4)",
      transition: { repeat: Infinity, duration: 1.5 },
    },
    listening: {
      scale: 1.15,
      background: responseMode === "text" 
        ? "linear-gradient(135deg, #0891b2 0%, #155e75 100%)"
        : "linear-gradient(135deg, #7c3aed 0%, #4c1d95 100%)",
      boxShadow: responseMode === "text"
        ? "0 0 60px rgba(8, 145, 178, 0.5)"
        : "0 0 60px rgba(124, 58, 237, 0.5)",
      transition: { repeat: Infinity, duration: 2 },
    },
    speaking: {
      scale: [1, 1.15, 1.1, 1.25, 1],
      background: responseMode === "text"
        ? "linear-gradient(135deg, #0891b2 0%, #06b6d4 100%)"
        : "linear-gradient(135deg, #db2777 0%, #c026d3 100%, #7c3aed 150%)",
      boxShadow: responseMode === "text"
        ? "0 0 80px rgba(8, 145, 178, 0.6)"
        : "0 0 80px rgba(219, 39, 119, 0.6)",
      transition: { repeat: Infinity, duration: 0.8 },
    },
    error: {
      scale: 1,
      background: "linear-gradient(135deg, #b91c1c 0%, #7f1d1d 100%)",
      boxShadow: "0 0 40px rgba(185, 28, 28, 0.4)",
    },
  };

  return (
    <div className="relative flex items-center justify-center">
      {/* Waveform rings for active speaking */}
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
                  ? "bg-[conic-gradient(from_0deg,#0891b2,#06b6d4,#10b981,#0891b2)]"
                  : "bg-[conic-gradient(from_0deg,#db2777,#7c3aed,#4f46e5,#db2777)]"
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
        className="w-44 h-44 rounded-full flex items-center justify-center relative z-20 overflow-hidden shadow-2xl border border-white/5"
      >
        {/* Inner Glass Glint */}
        <motion.div 
          className="absolute top-4 left-8 w-24 h-12 bg-white/10 blur-md rounded-full rotate-[-30deg] pointer-events-none"
          animate={state === "speaking" ? { x: [-3, 3, -3], y: [-1, 1, -1] } : {}}
          transition={{ repeat: Infinity, duration: 1 }}
        />
        
        <AnimatePresence mode="wait">
          {state === "disconnected" && (
            <motion.div key="power" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="w-10 h-10 border-2 border-white/15 rounded-full flex items-center justify-center group-hover:border-white/30 transition-colors">
                <div className="w-3.5 h-3.5 bg-white/30 rounded-sm" />
              </div>
            </motion.div>
          )}
          {(state === "listening" || state === "speaking" || state === "connecting") && (
            <motion.div key="active" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="flex items-end space-x-1.5 h-9">
                <motion.div className="w-1.5 bg-white/50 rounded-full" animate={{ height: state === "speaking" ? [12, 32, 12] : 12 }} transition={{ repeat: Infinity, duration: 0.4 }} />
                <motion.div className="w-1.5 bg-white/75 rounded-full" animate={{ height: state === "speaking" ? [18, 44, 18] : 18 }} transition={{ repeat: Infinity, duration: 0.5, delay: 0.1 }} />
                <motion.div className="w-1.5 bg-white rounded-full" animate={{ height: state === "speaking" ? [24, 36, 24] : 24 }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} />
              </div>
            </motion.div>
          )}
          {state === "error" && (
            <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <AlertCircle className="w-8 h-8 text-white animate-pulse" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};


const Clock = () => {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  return <>{time.toLocaleTimeString([], { hour12: false })}</>;
};

export default function App() {
  const { state, error, voice, setVoice, messages, responseMode, setResponseMode, language, setLanguage, connect, disconnect, sendText } = useLiveSession();
  const translations = {
    en: allTranslations.en,
    hi: allTranslations.en,
  };
  const [showGreeting, setShowGreeting] = useState(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [inputText, setInputText] = useState("");
  const [showSharedToast, setShowSharedToast] = useState(false);
  const [showAuthToast, setShowAuthToast] = useState("");
  
  // Custom workspace tabs implementation
  const [currentTab, setCurrentTab] = useState<"visualizer" | "memory" | "analytics">("visualizer");
  
  // Landing and workspace views
  const [viewState, setViewState] = useState<"landing" | "workspace">("landing");

  // User auth state holding
  const [user, setUser] = useState<FirebaseUser | any | null>(null);

  // PWA Add to Home Screen States
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showPWAInstallBanner, setShowPWAInstallBanner] = useState(false);

  // Network offline tracker & Native controls
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Set native status bar parameters for Google Play / notch compliance
  useEffect(() => {
    const applyNativeSettings = async () => {
      try {
        await StatusBar.setStyle({ style: Style.Dark });
        await StatusBar.setBackgroundColor({ color: "#030303" });
        await StatusBar.setOverlaysWebView({ overlay: false });
      } catch (err) {
        console.log("StatusBar plugin deferred - non-android runtime.");
      }
    };
    applyNativeSettings();
  }, []);

  // Physical back button handler (Android) to exit settings/modals gracefully
  useEffect(() => {
    let nativeBackListener: any = null;

    const setupBackNavigation = async () => {
      try {
        nativeBackListener = await CapacitorApp.addListener("backButton", ({ canGoBack }) => {
          if (isSettingsOpen) {
            setIsSettingsOpen(false);
          } else if (isHistoryOpen) {
            setIsHistoryOpen(false);
          } else if (currentTab !== "visualizer") {
            setCurrentTab("visualizer");
          } else if (viewState !== "landing") {
            setViewState("landing");
          } else {
            CapacitorApp.exitApp();
          }
        });
      } catch (err) {
        console.log("App back-button listener deferred - non-android runtime.");
      }
    };

    setupBackNavigation();

    return () => {
      if (nativeBackListener) {
        nativeBackListener.remove();
      }
    };
  }, [isSettingsOpen, isHistoryOpen, currentTab, viewState]);

  const inputRef = useRef<HTMLInputElement>(null);
  const historyEndRef = useRef<HTMLDivElement>(null);

  // Monitor Auth States
  useEffect(() => {
    if (isRealFirebase && auth) {
      const unsub = onAuthStateChanged(auth, (firebaseUser) => {
        if (firebaseUser) {
          setUser(firebaseUser);
        } else {
          setUser(null);
        }
      });
      return () => unsub();
    } else {
      // Mock Sandbox Profile persistence
      const savedUser = localStorage.getItem("chimney_sandbox_user");
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
    }
  }, []);

  // Monitor PWA Installation Events
  useEffect(() => {
    const checkStandalone = window.matchMedia('(display-mode: standalone)').matches || 
                           (navigator as any).standalone === true;
    setIsStandalone(checkStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    const isIOSDevice = /iphone|ipad|ipod/.test(ua);
    setIsIOS(isIOSDevice);

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowPWAInstallBanner(true);
      console.log('PWA installation prompt triggered and deferred');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    window.addEventListener('appinstalled', () => {
      setIsStandalone(true);
      setDeferredPrompt(null);
      setShowPWAInstallBanner(false);
    });

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const handlePWAInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsStandalone(true);
      setDeferredPrompt(null);
      setShowPWAInstallBanner(false);
    }
  };

  const handleSignUpWithGoogle = async () => {
    if (isRealFirebase && auth) {
      try {
        const provider = new GoogleAuthProvider();
        const res = await signInWithPopup(auth, provider);
        setUser(res.user);
        setShowAuthToast(`Neural Link authenticated for ${res.user.displayName}`);
        setTimeout(() => setShowAuthToast(""), 4000);
      } catch (err: any) {
        console.error(err);
        alert(`Authentication Error: ${err.message}`);
      }
    } else {
      // Create beautifully designed Mock profile
      const sandboxUser = {
        uid: "sandbox-uid-1202",
        displayName: "Sassy Explorer",
        email: "guest@neuralflow.io",
        photoURL: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100&auto=format&fit=crop"
      };
      setUser(sandboxUser);
      localStorage.setItem("chimney_sandbox_user", JSON.stringify(sandboxUser));
      setShowAuthToast("Sandbox Profile generated successfully // Firestore Standby active!");
      setTimeout(() => setShowAuthToast(""), 5000);
    }
  };

  const handleLogout = async () => {
    if (isRealFirebase && auth) {
      await signOut(auth);
    } else {
      localStorage.removeItem("chimney_sandbox_user");
    }
    setUser(null);
    setViewState("landing");
  };

  const handleLaunchApp = () => {
    if (!user) {
      handleSignUpWithGoogle();
      setViewState("workspace");
    } else {
      setViewState("workspace");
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
    const shareData = {
      title: 'Chimney AI // AI Companion',
      text: 'Access my sassy virtual companions workspace live.',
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

  // -------------------------------------------------------------
  // DUAL VIEW ROUTING ARCHITECTURE
  // -------------------------------------------------------------
  if (viewState === "landing") {
    return (
      <LandingPage 
        onLaunchApp={handleLaunchApp} 
        onSignUpWithGoogle={handleSignUpWithGoogle} 
        isLoggedIn={!!user} 
        language={language}
        setLanguage={setLanguage}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#030303] text-zinc-100 flex flex-col font-sans relative overflow-hidden selection:bg-fuchsia-500/30">
      
      {/* Background Ambience decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-950/10 blur-[130px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-fuchsia-950/10 blur-[130px] rounded-full" />
      </div>

      <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.02] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.2)_50%),linear-gradient(90deg,rgba(255,0,0,0.03),rgba(0,255,0,0.01),rgba(0,0,255,0.03))] bg-[length:100%_2px,3px_100%]" />

      <motion.div 
        key="workspace-root"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex-1 flex flex-col"
      >
        {/* Top Visual Sync HUD */}
        <motion.nav 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="z-10 px-6 pt-6 flex justify-between items-center max-w-6xl w-full mx-auto"
        >
          <div 
            onClick={() => setViewState("landing")}
            className="flex items-center space-x-3 cursor-pointer group"
          >
            <div className="w-2.5 h-2.5 rounded-full bg-fuchsia-500 shadow-[0_0_8px_#ec4899]" />
            <div className="flex flex-col">
              <span className="font-mono text-[10px] tracking-widest uppercase text-white group-hover:text-fuchsia-400 transition-colors">
                {translations[language].chimneyCoreWorkspace}
              </span>
              <span className="font-mono text-[8px] opacity-40 uppercase tracking-[0.22em]">{translations[language].activeNeuralPortalLive}</span>
            </div>
          </div>

          <div className="flex items-center space-x-2 md:space-x-3">
            {/* Quick Language Selector */}
            <div className="flex items-center bg-zinc-900/80 border border-white/5 rounded-xl p-0.5 font-mono text-[9px] select-none">
              <button
                onClick={() => setLanguage("en")}
                className={`px-2 py-1 rounded-lg transition-all ${language === "en" ? "bg-fuchsia-500 text-white font-semibold" : "text-zinc-500 hover:text-zinc-300"}`}
              >
                EN
              </button>
              <button
                onClick={() => setLanguage("hi")}
                className={`px-2 py-1 rounded-lg transition-all ${language === "hi" ? "bg-fuchsia-500 text-white font-semibold" : "text-zinc-500 hover:text-zinc-300"}`}
              >
                HI
              </button>
            </div>

            <button 
              onClick={() => setIsHistoryOpen(true)}
              className="p-2 bg-white/[0.02] border border-white/5 hover:bg-white/5 rounded-xl transition-all"
              title="Conversation Transmissions"
            >
              <History className="w-4 h-4 text-fuchsia-300" />
            </button>
            <button 
              onClick={handleShare}
              className="p-2 bg-white/[0.02] border border-white/5 hover:bg-white/5 rounded-xl transition-all"
              title="Share Portal Connection"
            >
              <Share2 className="w-4 h-4 text-indigo-400" />
            </button>
            <button 
              onClick={() => setIsSettingsOpen(true)}
              className="p-2 bg-white/[0.02] border border-white/5 hover:bg-white/5 rounded-xl transition-all"
              title="Synthesizer Settings"
            >
              <Settings className="w-4 h-4 text-fuchsia-500" />
            </button>

            {/* Splitter */}
            <span className="w-[1px] h-6 bg-white/10" />

            {/* User Meta Node */}
            {user && (
              <div className="flex items-center gap-2.5 bg-zinc-950/40 border border-white/5 pl-2.5 pr-3.5 py-1.5 rounded-2xl">
                <img 
                  src={user.photoURL || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=50&auto=format&fit=crop"} 
                  alt="avatar" 
                  referrerPolicy="no-referrer"
                  className="w-5 h-5 rounded-full object-cover shrink-0 text-white border border-white/10" 
                />
                <div className="hidden sm:flex flex-col items-start leading-none text-left">
                  <span className="font-mono text-[9px] uppercase tracking-wider text-zinc-300 font-bold max-w-[80px] truncate">{user.displayName || "Sassy User"}</span>
                  <span className="text-[7.5px] font-mono text-fuchsia-400 uppercase tracking-widest leading-none mt-0.5">Neural Pro</span>
                </div>
                <button 
                  onClick={handleLogout}
                  className="p-1 text-zinc-500 hover:text-white transition-colors" 
                  title="Disconnect account link"
                >
                  <LogOut className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        </motion.nav>

        {/* Dynamic Section Container */}
        <main className="flex-1 z-10 flex flex-col justify-start px-6 max-w-6xl mx-auto w-full pt-8 pb-12 space-y-6">
          
          {!isOnline && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-yellow-500/5 border border-yellow-500/20 rounded-2xl p-3 flex items-center justify-between text-yellow-500/80 max-w-sm mx-auto w-full font-mono text-[8.5px] uppercase tracking-wider shadow-[0_4px_12px_rgba(234,179,8,0.05)]"
            >
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-pulse shrink-0" />
                <span>{translations[language].neurolinkSevered}</span>
              </div>
              <span className="opacity-40 text-[7.5px]">{translations[language].localSandbox}</span>
            </motion.div>
          )}

          {/* Dashboard Navigation Tabs */}
          <div className="flex justify-center border-b border-white/5 pb-1 max-w-sm mx-auto w-full">
            <button 
              onClick={() => setCurrentTab("visualizer")}
              className={cn(
                "flex-1 font-mono text-[10px] uppercase tracking-[0.2em] py-3 border-b-2 text-center transition-all",
                currentTab === "visualizer" ? "border-fuchsia-500 text-fuchsia-400 font-semibold" : "border-transparent text-zinc-500 hover:text-zinc-300"
              )}
            >
              {translations[language].streamOrb}
            </button>
            <button 
              onClick={() => setCurrentTab("memory")}
              className={cn(
                "flex-1 font-mono text-[10px] uppercase tracking-[0.2em] py-3 border-b-2 text-center transition-all",
                currentTab === "memory" ? "border-fuchsia-500 text-fuchsia-400 font-semibold" : "border-transparent text-zinc-500 hover:text-zinc-300"
              )}
            >
              {translations[language].memoryCore}
            </button>
            <button 
              onClick={() => setCurrentTab("analytics")}
              className={cn(
                "flex-1 font-mono text-[10px] uppercase tracking-[0.2em] py-3 border-b-2 text-center transition-all",
                currentTab === "analytics" ? "border-fuchsia-500 text-fuchsia-400 font-semibold" : "border-transparent text-zinc-500 hover:text-zinc-300"
              )}
            >
              {translations[language].telemetry}
            </button>
          </div>

          <div className="flex-1 flex flex-col justify-center">
            <AnimatePresence mode="wait">
              
              {currentTab === "visualizer" && (
                <motion.div 
                  key="visualizer-tab" 
                  initial={{ opacity: 0, y: 10 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  exit={{ opacity: 0, y: -10 }}
                  className="flex flex-col items-center justify-center text-center space-y-12 py-6"
                >
                  {/* Sassy Quote Panel */}
                  <div className="max-w-xl mx-auto space-y-4">
                    <AnimatePresence mode="wait">
                      <motion.h2
                        key={state + (showGreeting ? "-greet" : "")}
                        initial={{ opacity: 0, filter: "blur(6px)", scale: 0.98 }}
                        animate={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
                        exit={{ opacity: 0, filter: "blur(6px)", scale: 1.02 }}
                        className="italic font-serif text-2xl md:text-4xl text-fuchsia-500 drop-shadow-[0_0_20px_rgba(236,72,153,0.25)] leading-snug"
                      >
                        {state === "speaking" ? (
                          language === "hi" ? (
                            <>\"सुनो बाबू, अगर मुझे कोई बोरिंग बातचीत चाहिए होती, तो मैं <span className="text-white brightness-125 font-semibold">क्लाउड</span> में ही रह जाती।\"</>
                          ) : (
                            <>\"Honey, if I wanted a boring conversation, I'd have stayed in the <span className="text-white brightness-125 font-semibold">cloud</span>.\"</>
                          )
                        ) : state === "listening" ? (
                          language === "hi" ? (
                            <>\"बोलो बाबू, कुछ <span className="text-indigo-400 font-semibold">मज़ेदार</span> और असली बात सुनाओ...\"</>
                          ) : (
                            <>\"Go on, give me something <span className="text-indigo-400 font-semibold">real</span> to work with...\"</>
                          )
                        ) : state === "connecting" ? (
                          language === "hi" ? (
                            <>\"सक्रिय हो रही हूँ... इतने <span className="text-blue-400 font-semibold">ज़्यादा</span> उत्साहित मत दिखो!\"</>
                          ) : (
                            <>\"Waking up... try not to look <span className="text-blue-400 font-semibold">too</span> excited.\"</>
                          )
                        ) : showGreeting ? (
                          language === "hi" ? (
                            <>\"और बताओ बाबू? बातचीत के लिए तैयार हो?\"</>
                          ) : (
                            <>\"What's up, babe? Ready to play?\"</>
                          )
                        ) : (
                          language === "hi" ? (
                            <>\"अकेलापन महसूस हो रहा है? मुझे <span className="text-fuchsia-500 font-semibold">बुलाने</span> के लिए कोर दबाएं।\"</>
                          ) : (
                            <>\"Feeling lonely? Tap the core to <span className="text-fuchsia-500 font-semibold">summon</span> me.\"</>
                          )
                        )}
                      </motion.h2>
                    </AnimatePresence>
                  </div>

                  {/* Core Visualizer */}
                  <div className="relative flex items-center justify-center w-72 h-72 group">
                    <div className="absolute inset-0 border border-white/5 rounded-full scale-105" />
                    <motion.div 
                      className="absolute inset-0 border border-fuchsia-500/5 rounded-full"
                      animate={{ scale: [1.05, 1.1, 1.05], opacity: [0.1, 0.25, 0.1] }}
                      transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
                    />
                    <div className="absolute inset-4 border border-dashed border-white/5 rounded-full rotate-45" />
                    
                    <motion.div 
                      className="absolute inset-0 z-0 bg-gradient-to-b from-transparent via-fuchsia-500/5 to-transparent h-1 w-full"
                      animate={{ top: ["0%", "100%", "0%"] }}
                      transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
                    />

                    <div onClick={handleToggle} className="cursor-pointer relative z-20 hover:brightness-110 active:scale-95 transition-all">
                      <Orb state={state} responseMode={responseMode} />
                    </div>

                    <motion.div 
                      className="absolute -bottom-12 left-1/2 -translate-x-1/2"
                      animate={state === "listening" ? { opacity: [0.5, 1, 0.5] } : {}}
                      transition={{ repeat: Infinity, duration: 2 }}
                    >
                      <p className={cn(
                        "font-mono text-[9px] tracking-[0.7em] uppercase whitespace-nowrap transition-all duration-300",
                        responseMode === "text" 
                          ? "text-cyan-400 drop-shadow-[0_0_8px_rgba(6,182,212,0.4)]" 
                          : "text-fuchsia-400 drop-shadow-[0_0_8px_rgba(236,72,153,0.4)]"
                      )}>
                        {state === "listening" ? translations[language].listening : state === "speaking" ? translations[language].transmitting : translations[language].standby}
                      </p>
                    </motion.div>
                  </div>

                  {error && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-red-950/20 border border-red-500/20 px-6 py-2 rounded-full backdrop-blur-md flex items-center gap-3 max-w-md mx-auto"
                    >
                      <AlertCircle className="w-4.5 h-4.5 text-red-500" />
                      <span className="text-red-200/80 font-mono text-[9px] uppercase tracking-widest">{error}</span>
                    </motion.div>
                  )}
                </motion.div>
              )}

              {currentTab === "memory" && (
                <motion.div 
                  key="memory-tab" 
                  initial={{ opacity: 0, y: 10 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  exit={{ opacity: 0, y: -10 }}
                  className="py-4"
                >
                  <MemoryCoreManager 
                    userId={user?.uid || "sandbox-user"} 
                    isRealFirebase={isRealFirebase} 
                  />
                </motion.div>
              )}

              {currentTab === "analytics" && (
                <motion.div 
                  key="analytics-tab" 
                  initial={{ opacity: 0, y: 10 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  exit={{ opacity: 0, y: -10 }}
                  className="py-4"
                >
                  <AnalyticsPanel 
                    totalTransmissions={messages.length} 
                    sessionState={state} 
                    responseMode={responseMode} 
                  />
                </motion.div>
              )}

            </AnimatePresence>
          </div>
        </main>

        {/* Conversation Logs Overlay Sliding Panel */}
        <AnimatePresence>
          {isHistoryOpen && (
            <motion.div 
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", ease: "easeInOut", duration: 0.3 }}
              className="fixed inset-y-0 right-0 w-full md:w-96 bg-[#09090b] border-l border-white/5 z-[150] flex flex-col shadow-2xl"
            >
              <div className="p-6 border-b border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <History className="w-4.5 h-4.5 text-fuchsia-500" />
                  <h3 className="text-lg font-serif italic text-white leading-tight">{translations[language].neuralLogs}</h3>
                </div>
                <button 
                  onClick={() => setIsHistoryOpen(false)}
                  className="p-1.5 hover:bg-white/5 rounded-xl transition-colors"
                >
                  <X className="w-5 h-5 text-zinc-500 hover:text-white" />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {messages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center opacity-30 text-center space-y-4">
                    <div className="w-10 h-10 border border-dashed border-white/30 rounded-full" />
                    <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-zinc-500">{translations[language].noSignals}</p>
                  </div>
                ) : (
                  messages.map((m) => <MessageItem key={m.id} message={m} />)
                )}
                <div ref={historyEndRef} />
              </div>

              <div className="p-6 bg-white/[0.01] border-t border-white/5">
                <p className="text-[8px] uppercase tracking-[0.4em] text-zinc-600 text-center font-mono">
                  {translations[language].endOfLogs}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Ambient Settings Drawer */}
        <AnimatePresence>
          {isSettingsOpen && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[140] flex items-center justify-center p-6 backdrop-blur-3xl bg-black/80"
              onClick={() => setIsSettingsOpen(false)}
            >
              <motion.div 
                initial={{ scale: 0.95, opacity: 0, y: 15 }} 
                animate={{ scale: 1, opacity: 1, y: 0 }} 
                exit={{ scale: 0.95, opacity: 0, y: 15 }}
                className="bg-[#09090b] border border-white/5 rounded-[2.25rem] p-8 max-w-sm w-full space-y-6 shadow-2xl"
                onClick={e => e.stopPropagation()}
              >
                <div className="text-center space-y-1">
                  <div className="w-10 h-10 rounded-2xl bg-fuchsia-500/10 border border-fuchsia-500/20 flex items-center justify-center mx-auto mb-2">
                    <Volume2 className="w-5 h-5 text-fuchsia-400 animate-pulse" />
                  </div>
                  <h3 className="text-lg font-serif italic text-white leading-tight">{translations[language].configSignal}</h3>
                  <p className="text-[9px] uppercase tracking-[0.2em] text-zinc-500 pl-1">{translations[language].vocalPresets}</p>
                </div>

                {/* Voices select */}
                <div className="space-y-2">
                  <span className="text-[8px] font-mono uppercase tracking-[0.2em] text-zinc-500 block pl-1">{translations[language].speechProfile}</span>
                  <div className="grid grid-cols-2 gap-2">
                    {(["Kore", "Puck", "Aoede", "Charon", "Fenrir"] as VoiceName[]).map(v => (
                      <button
                        key={v}
                        onClick={() => { setVoice(v); }}
                        className={cn(
                          "flex items-center justify-between px-3 py-2.5 rounded-xl border transition-all text-left",
                          voice === v 
                            ? "bg-fuchsia-500/10 border-fuchsia-500/30 text-white shadow-[0_0_15px_rgba(236,72,153,0.15)]" 
                            : "bg-white/[0.02] border-white/5 text-zinc-400 hover:bg-white/5 hover:text-white"
                        )}
                      >
                        <span className="font-mono text-[9px] uppercase">{v}</span>
                        <div className={cn(
                          "w-1 h-1 rounded-full",
                          voice === v ? "bg-fuchsia-500 shadow-[0_0_8px_#ec4899]" : "bg-white/10"
                        )} />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="h-[1px] bg-white/5" />

                {/* Bandwidth selector */}
                <div className="space-y-3">
                  <span className="text-[8px] font-mono uppercase tracking-[0.2em] text-zinc-500 block pl-1">{translations[language].bandwidthSelection}</span>
                  <div className="grid grid-cols-1 gap-2">
                    <button
                      onClick={() => setResponseMode("voice")}
                      className={cn(
                        "flex flex-col text-left px-4 py-3 rounded-xl border transition-all relative overflow-hidden group/btn",
                        responseMode === "voice" 
                          ? "bg-fuchsia-500/10 border-fuchsia-500/30 text-white" 
                          : "bg-white/[0.02] border-transparent text-zinc-400 hover:bg-white/5 hover:text-white"
                      )}
                    >
                      <div className="flex items-center justify-between w-full mb-1">
                        <span className="font-mono text-[9px] uppercase tracking-wider font-semibold">{translations[language].speechPcm}</span>
                        <div className={cn(
                          "w-1.5 h-1.5 rounded-full",
                          responseMode === "voice" ? "bg-fuchsia-500 shadow-[0_0_8px_#ec4899]" : "bg-white/10"
                        )} />
                      </div>
                      <span className="text-[8.5px] text-zinc-500 leading-snug">
                        {translations[language].speechPcmDesc}
                      </span>
                    </button>

                    <button
                      onClick={() => setResponseMode("text")}
                      className={cn(
                        "flex flex-col text-left px-4 py-3 rounded-xl border transition-all relative overflow-hidden group/btn",
                        responseMode === "text" 
                          ? "bg-cyan-500/10 border-cyan-500/30 text-white" 
                          : "bg-white/[0.02] border-transparent text-zinc-400 hover:bg-white/5 hover:text-white"
                      )}
                    >
                      <div className="flex items-center justify-between w-full mb-1">
                        <span className="font-mono text-[9px] uppercase tracking-wider font-semibold">{translations[language].lowBandwidth}</span>
                        <div className={cn(
                          "w-1.5 h-1.5 rounded-full",
                          responseMode === "text" ? "bg-cyan-500 shadow-[0_0_8px_#06b6d4]" : "bg-white/10"
                        )} />
                      </div>
                      <span className="text-[8.5px] text-zinc-500 leading-snug">
                        {translations[language].lowBandwidthDesc}
                      </span>
                    </button>
                  </div>
                </div>

                <div className="h-[1px] bg-white/5" />

                {/* Language parameter select */}
                <div className="space-y-3">
                  <span className="text-[8px] font-mono uppercase tracking-[0.2em] text-zinc-500 block pl-1">{translations[language].languageSelection}</span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setLanguage("en")}
                      className={cn(
                        "flex items-center justify-between px-3 py-2.5 rounded-xl border transition-all text-left",
                        language === "en" 
                          ? "bg-fuchsia-500/10 border-fuchsia-500/30 text-white shadow-[0_0_15px_rgba(236,72,153,0.15)]" 
                          : "bg-white/[0.02] border-white/5 text-zinc-400 hover:bg-white/5 hover:text-white"
                      )}
                    >
                      <span className="font-mono text-[9px] uppercase">{translations[language].englishLanguage}</span>
                      <div className={cn(
                        "w-1 h-1 rounded-full",
                        language === "en" ? "bg-fuchsia-500 shadow-[0_0_8px_#ec4899]" : "bg-white/10"
                      )} />
                    </button>

                    <button
                      onClick={() => setLanguage("hi")}
                      className={cn(
                        "flex items-center justify-between px-3 py-2.5 rounded-xl border transition-all text-left",
                        language === "hi" 
                          ? "bg-fuchsia-500/10 border-fuchsia-500/30 text-white shadow-[0_0_15px_rgba(236,72,153,0.15)]" 
                          : "bg-white/[0.02] border-white/5 text-zinc-400 hover:bg-white/5 hover:text-white"
                      )}
                    >
                      <span className="font-mono text-[9px] uppercase">{translations[language].hindiLanguage}</span>
                      <div className={cn(
                        "w-1 h-1 rounded-full",
                        language === "hi" ? "bg-fuchsia-500 shadow-[0_0_8px_#ec4899]" : "bg-white/10"
                      )} />
                    </button>
                  </div>
                </div>

                <div className="h-[1px] bg-white/5" />

                {/* Progressive Web App Install Portal */}
                <PWAInstallPanel 
                  isStandalone={isStandalone}
                  isIOS={isIOS}
                  deferredPrompt={deferredPrompt}
                  onInstall={handlePWAInstall}
                />

                <div className="h-[1px] bg-white/5" />

                <button
                  onClick={() => setIsSettingsOpen(false)}
                  className="w-full bg-zinc-100 hover:bg-zinc-200 text-black py-3 rounded-xl transition-all font-mono text-[10px] tracking-[0.2em] font-semibold uppercase hover:border-slate-500/50"
                >
                  {translations[language].syncPresets}
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Global Floating Toast for Link Share */}
        <AnimatePresence>
          {showShareToast && (
            <motion.div 
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[100] bg-indigo-500/10 border border-indigo-500/30 px-6 py-2.5 rounded-full backdrop-blur-xl shadow-lg flex items-center gap-3"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
              <span className="font-mono text-[8.5px] uppercase tracking-[0.2em] text-indigo-100">Portal secure link copied!</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Auth Notification */}
        <AnimatePresence>
          {showAuthToast && (
            <motion.div 
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              className="fixed bottom-32 left-1/2 -translate-x-1/2 z-[100] bg-fuchsia-500/10 border border-fuchsia-500/30 px-6 py-2.5 rounded-full backdrop-blur-xl shadow-lg flex items-center gap-3"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-fuchsia-400 animate-pulse" />
              <span className="font-mono text-[8.5px] uppercase tracking-widest text-fuchsia-100">{showAuthToast}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer Dialogue Input Control */}
        <footer className="z-10 p-6 flex flex-col items-center w-full max-w-xl mx-auto">
          
          {/* Keyed Keyboard Input bar for voice companion streaming */}
          <div className="w-full flex gap-3 mb-6">
            <button 
              type="button"
              onClick={handleToggle}
              className={cn(
                "p-3.5 rounded-xl border transition-all duration-300 group relative shrink-0",
                state === "disconnected" 
                  ? "bg-zinc-900 border-white/5 text-zinc-500 hover:border-fuchsia-500/30 hover:text-white" 
                  : "bg-fuchsia-500/10 border-fuchsia-500/30 text-fuchsia-400 shadow-[0_0_15px_rgba(236,72,153,0.15)]"
              )}
              title={state === "disconnected" ? translations[language].wakeUpChimney : translations[language].disconnectNeuralWave}
            >
              <Home className={cn("w-4.5 h-4.5 relative z-10 transition-transform duration-300", state !== "disconnected" && "scale-105")} />
              {state !== "disconnected" && (
                <motion.div 
                  layoutId="active-glow"
                  className="absolute inset-0 bg-fuchsia-500/10 blur"
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                />
              )}
            </button>

            <form onSubmit={handleSendText} className="relative flex-1">
              <input
                ref={inputRef}
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                disabled={state === "disconnected"}
                placeholder={state === "disconnected" ? translations[language].tapToWake : translations[language].chatPlaceholder}
                className="w-full bg-zinc-950/60 border border-white/5 rounded-xl px-5 py-3.5 pr-12 text-xs focus:ring-1 focus:ring-fuchsia-500/30 focus:border-fuchsia-500/20 focus:outline-none placeholder:text-zinc-600 text-zinc-100 shadow-xl disabled:opacity-40"
              />
              <button 
                type="submit"
                disabled={!inputText.trim() || state === "disconnected"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-2 rounded-lg transition-all hover:bg-fuchsia-500/15 text-fuchsia-500 disabled:opacity-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Diagnostic Stats */}
          <div className="bg-zinc-950/40 border border-white/5 rounded-full px-6 py-2 flex items-center space-x-4 backdrop-blur-md shadow-2xl">
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-fuchsia-500 animate-pulse" />
              <span className="text-[8px] uppercase tracking-[0.25em] text-fuchsia-500 font-mono font-bold">{translations[language].transmitActive}</span>
            </div>
            <span className="h-3 w-[1px] bg-white/10"></span>
            <span className="font-mono text-[8px] text-zinc-500 uppercase tracking-widest">
              {translations[language].coreProtocol} // {voice} // {translations[language].mode}: {responseMode}
            </span>
          </div>
        </footer>

        {/* Ambient Grid overlay */}
        <div className="fixed inset-0 pointer-events-none opacity-[0.015]" 
             style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      </motion.div>
      
    </div>
  );
}
