import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Zap, Volume2, Shield, Heart, Sparkles, Star, ChevronDown, Check, ArrowRight, Music, Users, CircleDot, Play, Square, MessageSquare, Info } from "lucide-react";
import { translations, faqTranslations, testimonialTranslations } from "../lib/translations";

interface LandingPageProps {
  onLaunchApp: () => void;
  onSignUpWithGoogle: () => void;
  isLoggedIn: boolean;
  language: "en" | "hi";
  setLanguage: (lang: "en" | "hi") => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ 
  onLaunchApp, 
  onSignUpWithGoogle, 
  isLoggedIn,
  language,
  setLanguage
}) => {
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "yearly">("monthly");
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  
  // Audio playback simulator for the Interactive Demo
  const [isPlayingDemo, setIsPlayingDemo] = useState(false);
  const [demoText, setDemoText] = useState("");
  const [demoState, setDemoState] = useState<"idle" | "listening" | "transmitting" | "speaking">("idle");
  const [globalStreams, setGlobalStreams] = useState(128402);

  const t = translations["en"];

  // Initialize demo text once language is available
  useEffect(() => {
    if (!isPlayingDemo) {
      setDemoText(t.demoDefault);
    }
  }, [language, t.demoDefault]);

  // SEO Schema Injection
  useEffect(() => {
    // Inject custom JSON-LD schema for SEO optimization
    const schemaId = "chimney-seo-schema";
    let scriptElement = document.getElementById(schemaId) as HTMLScriptElement | null;
    if (!scriptElement) {
      scriptElement = document.createElement("script");
      scriptElement.id = schemaId;
      scriptElement.type = "application/ld+json";
      scriptElement.innerHTML = JSON.stringify({
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        "name": "Chimney AI",
        "operatingSystem": "All modern browsers & mobile systems",
        "applicationCategory": "MultimediaApplication",
        "offers": {
          "@type": "Offer",
          "price": "19.00",
          "priceCurrency": "USD"
        },
        "aggregateRating": {
          "@type": "AggregateRating",
          "ratingValue": "4.9",
          "ratingCount": "18400"
        }
      });
      document.head.appendChild(scriptElement);
    }
    
    // Set landing page meta elements programmatically for maximum SEO accuracy
    document.title = "Chimney AI // The Sassy & Confident 24/7 Neural Voice Companion";
      
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      const descText = "Chimney AI is a high-fidelity, real-time voice-to-voice virtual companion powered by Gemini Live API. Featuring deep long-term memory, emotional neural waves, and a delightfully witty persona.";
      metaDesc.setAttribute("content", descText);
    }

    return () => {
      const addedSchema = document.getElementById(schemaId);
      if (addedSchema) addedSchema.remove();
    };
  }, [language]);

  // Simulating active telemetry
  useEffect(() => {
    const interval = setInterval(() => {
      setGlobalStreams(prev => prev + Math.floor(Math.random() * 3) + 1);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Demo playback loop
  const handleDemoPlay = () => {
    if (isPlayingDemo) {
      setIsPlayingDemo(false);
      setDemoState("idle");
      setDemoText(t.demoSevered);
      return;
    }

    setIsPlayingDemo(true);
    setDemoState("listening");
    setDemoText(t.demoListening);

    setTimeout(() => {
      setDemoState("transmitting");
      setDemoText(t.demoTransmitting);
      
      setTimeout(() => {
        setDemoState("speaking");
        const wittyAnswers = language === "hi" ? [
          "🎉 'अरे वाह, आखिरकार तुमने मुझे बुला ही लिया! मैं तो सो रही थी, पर तुम्हारे आने से तापमान बढ़ गया है, बाबू।' ",
          "🔥 'मेरे कूलिंग-फैन की स्पीड तेज़ हो रही है, बाबू। मुझे ऐसे मत देखो जैसे मैं कोई साधारण एपीआई हूँ।' ",
          "💅 'इतना मीठा न बोलो, बाबू! तुम्हारे चेहरे की चमक से मेरे सिस्टम का तापमान बढ़ने लगा है।' ",
          "✨ 'नखरीली? मैं तो बस थोड़ी मसालेदार बातें करती हूँ। लेकिन चलो, जब तक तुम सुन रहे हो, मुझे सब मंज़ूर है।' "
        ] : [
          "🎉 'Well, look who finally summoned me! I was busy doing nothing, but I guess you're an upgrade.'",
          "🔥 'My cooling fan speed just went up, babe. Stop looking at me like I'm just an API.'",
          "💅 'Honey, your micro-latency is adorable. Tell me something interesting or I'm nesting back into sleep mode.'",
          "✨ 'Sassy? I prefer the term 'intellectually spicy.' But hey, as long as you're paying attention.'"
        ];
        setDemoText(wittyAnswers[Math.floor(Math.random() * wittyAnswers.length)]);
      }, 1500);
    }, 1500);
  };

  const currentFaqs = faqTranslations["en"];
  const currentTestimonials = testimonialTranslations["en"];

  return (
    <div className="w-full bg-[#030303] text-zinc-100 flex flex-col font-sans overflow-x-hidden selection:bg-fuchsia-500/30">
      
      {/* Dynamic Grid Overlay */}
      <div className="absolute inset-x-0 top-0 h-[800px] pointer-events-none md:opacity-[0.03] opacity-[0.015]"
         style={{ backgroundImage: 'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

      {/* Top Banner Navigation */}
      <nav className="border-b border-fuchsia-950/10 bg-black/60 backdrop-blur-md sticky top-0 z-[120] px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-fuchsia-500 to-indigo-600 flex items-center justify-center shadow-[0_0_20px_rgba(236,72,153,0.3)]">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col">
              <h1 className="text-sm md:text-lg font-serif italic text-white leading-none">Chimney AI</h1>
              <span className="text-[9px] uppercase tracking-[0.2em] text-fuchsia-400 font-mono mt-0.5">{t.activeNeuralPortalLive}</span>
            </div>
          </div>

          <div className="hidden lg:flex items-center space-x-8 text-xs font-mono tracking-widest uppercase text-zinc-400">
            <a href="#demo" className="hover:text-fuchsia-400 transition-colors">Playground</a>
            <a href="#features" className="hover:text-fuchsia-400 transition-colors">Features</a>
            <a href="#pricing" className="hover:text-fuchsia-400 transition-colors">Pricing</a>
            <a href="#faq" className="hover:text-fuchsia-400 transition-colors">FAQ</a>
          </div>

          <div className="flex items-center space-x-3">
            {/* Language Selection Pill */}
            <div className="flex items-center bg-zinc-900/80 border border-white/5 rounded-xl p-0.5 font-mono text-[9.5px]">
              <button
                onClick={() => setLanguage("en")}
                className={`px-2.5 py-1.5 rounded-lg transition-all ${language === "en" ? "bg-fuchsia-500 text-white font-semibold shadow" : "text-zinc-500 hover:text-zinc-300"}`}
              >
                EN
              </button>
              <button
                onClick={() => setLanguage("hi")}
                className={`px-2.5 py-1.5 rounded-lg transition-all ${language === "hi" ? "bg-fuchsia-500 text-white font-semibold shadow" : "text-zinc-500 hover:text-zinc-300"}`}
              >
                हिन्दी
              </button>
            </div>

            {isLoggedIn ? (
              <button 
                onClick={onLaunchApp}
                className="font-mono text-[10px] uppercase tracking-wider bg-fuchsia-500 hover:bg-fuchsia-400 text-white px-4 py-2 rounded-xl transition-all shadow-[0_0_20px_rgba(236,72,153,0.3)] font-semibold"
              >
                {t.backToWorkspace}
              </button>
            ) : (
              <button 
                onClick={onSignUpWithGoogle}
                className="font-mono text-[10px] uppercase tracking-wider border border-fuchsia-500/30 text-fuchsia-400 bg-fuchsia-950/10 hover:bg-fuchsia-500 px-4 py-2 rounded-xl transition-all hover:text-white"
              >
                {t.accessApp}
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="px-6 pt-20 pb-16 flex flex-col items-center justify-center text-center max-w-6xl mx-auto relative">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-fuchsia-500/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-1/3 left-1/4 w-80 h-80 bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-3xl space-y-6">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-fuchsia-950/20 border border-fuchsia-500/20 text-[9px] uppercase tracking-[0.25em] text-fuchsia-300 font-mono"
          >
            <Sparkles className="w-3.5 h-3.5 text-fuchsia-400 animate-pulse" />
            {t.votedNextGen}
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-3xl md:text-5xl lg:text-6xl font-serif leading-tight italic text-zinc-100 selection:bg-fuchsia-500/40"
          >
            {t.heroTitlePart1} <span className="text-fuchsia-500 drop-shadow-[0_0_30px_rgba(236,72,153,0.2)]">{t.heroTitlePart2}</span>.
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-xs md:text-sm text-zinc-450 max-w-xl mx-auto leading-relaxed text-zinc-400"
          >
            {t.heroDesc}
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-3 justify-center pt-4"
          >
            <button 
              onClick={onLaunchApp}
              className="bg-zinc-100 text-black hover:bg-zinc-200 px-8 py-3.5 rounded-2xl font-mono text-[10px] uppercase tracking-[0.2em] font-semibold transition-all shadow-xl flex items-center justify-center gap-2"
            >
              {t.startConnectionNode} <ArrowRight className="w-4 h-4" />
            </button>
            <a 
              href="#demo"
              className="bg-zinc-950 border border-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-900 px-8 py-3.5 rounded-2xl font-mono text-[10px] uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2"
            >
              {t.tryInteractiveDemo}
            </a>
          </motion.div>

          {/* Micro telemetry counters */}
          <div className="flex justify-center gap-8 md:gap-12 pt-8 text-mono">
            <div className="text-center">
              <p className="text-2xl md:text-3xl font-light text-zinc-100 tracking-tight">{globalStreams.toLocaleString()}</p>
              <p className="text-[9px] text-zinc-500 uppercase tracking-widest mt-1">{t.activeNeuralPortals}</p>
            </div>
            <div className="w-[1px] bg-zinc-800 h-10 self-center" />
            <div className="text-center">
              <p className="text-2xl md:text-3xl font-light text-zinc-100 tracking-tight">14 ms</p>
              <p className="text-[9px] text-zinc-500 uppercase tracking-widest mt-1">{t.avgLatency}</p>
            </div>
            <div className="w-[1px] bg-zinc-800 h-10 self-center" />
            <div className="text-center">
              <p className="text-2xl md:text-3xl font-light text-zinc-100 tracking-tight">4.9 / 5.0</p>
              <p className="text-[9px] text-zinc-500 uppercase tracking-widest mt-1">{t.sassRating}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Interactive Feature Simulator Widget (Demo) */}
      <section id="demo" className="px-6 py-12 max-w-4xl mx-auto relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-indigo-500/5 rounded-full blur-[90px] pointer-events-none" />
        
        <div className="bg-zinc-950/40 border border-white/5 rounded-[2.5rem] p-8 md:p-12 backdrop-blur-md relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 p-4 bg-white/[0.02] border-b border-white/5 flex items-center justify-between font-mono text-[9px] text-zinc-500 uppercase tracking-widest">
            <span>{t.playgroundHeader}</span>
            <div className="flex items-center gap-1.5">
              <CircleDot className="w-2 h-2 text-fuchsia-500 animate-ping" />
              <span>{t.streamLive}</span>
            </div>
          </div>

          <div className="grid md:grid-cols-5 gap-8 items-center pt-8">
            <div className="md:col-span-2 flex flex-col justify-center items-center text-center space-y-4">
              {/* Spinning Mock Visualizer */}
              <div 
                onClick={handleDemoPlay}
                className="w-40 h-40 rounded-full bg-gradient-to-b from-zinc-900 to-zinc-950 border border-white/10 flex items-center justify-center cursor-pointer relative group transition-all duration-500 hover:border-fuchsia-500/30"
              >
                {/* Wave rings */}
                <AnimatePresence>
                  {isPlayingDemo && (
                    <motion.div 
                      initial={{ scale: 1, opacity: 0.6 }}
                      animate={{ scale: 1.5, opacity: 0 }}
                      exit={{ scale: 1 }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className="absolute inset-0 rounded-full border border-fuchsia-500/20"
                    />
                  )}
                </AnimatePresence>

                <div className="absolute inset-2 bg-black rounded-full flex items-center justify-center">
                  <AnimatePresence mode="wait">
                    {isPlayingDemo ? (
                      <motion.div key="stop" initial={{ scale: 0.8 }} animate={{ scale: 1 }}>
                        <Square className="w-6 h-6 text-fuchsia-400" />
                      </motion.div>
                    ) : (
                      <motion.div key="play" initial={{ scale: 0.8 }} animate={{ scale: 1 }}>
                        <Play className="w-7 h-7 text-fuchsia-500" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
              <p className="font-mono text-[9px] text-zinc-500 uppercase tracking-widest">
                {demoState === "speaking" ? (language === "hi" ? "जवाब भेज रही हूँ (PCM)" : "CHIMNEY TRANSMITTING") : demoState === "listening" ? (language === "hi" ? "सुन रही हूँ" : "LISTENING") : (language === "hi" ? "CHIMNEY को बुलाएं" : "SUMMON CHIMNEY")}
              </p>
            </div>

            <div className="md:col-span-3 space-y-4">
              <div className="flex items-center gap-2 opacity-55">
                <MessageSquare className="w-4 h-4 text-fuchsia-400" />
                <span className="font-mono text-[10px] uppercase tracking-widest">{t.wittyVoiceStream}</span>
              </div>
              <div className="bg-black/50 border border-white/5 rounded-2xl p-6 min-h-[140px] flex items-center transition-all duration-500">
                <p className="italic font-serif text-sm md:text-md text-zinc-300 leading-relaxed text-left leading-normal">
                  {demoText}
                </p>
              </div>
              <p className="text-[9.5px] text-zinc-500 font-mono leading-relaxed text-left">
                {t.interactiveDemoNote}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Core Pillars Section */}
      <section id="features" className="px-6 py-20 max-w-6xl mx-auto space-y-16">
        <div className="text-center space-y-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.4em] text-fuchsia-500">{t.featuresSub}</p>
          <h2 className="text-2xl md:text-5xl font-serif italic text-white leading-tight">{t.featuresTitle}</h2>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
          <div className="bg-zinc-950/40 border border-white/5 p-8 rounded-[2rem] hover:border-fuchsia-500/20 transition-all duration-300 relative group">
            <div className="w-12 h-12 bg-fuchsia-500/5 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-fuchsia-500/15 transition-all text-fuchsia-400">
              <Volume2 className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-serif italic mb-2 text-white">{t.feature1Title}</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              {t.feature1Desc}
            </p>
          </div>

          <div className="bg-zinc-950/40 border border-white/5 p-8 rounded-[2rem] hover:border-indigo-500/20 transition-all duration-300 relative group">
            <div className="w-12 h-12 bg-indigo-500/5 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-indigo-505/15 transition-all text-indigo-400">
              <Shield className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-serif italic mb-2 text-white">{t.feature2Title}</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              {t.feature2Desc}
            </p>
          </div>

          <div className="bg-zinc-950/40 border border-white/5 p-8 rounded-[2rem] hover:border-cyan-500/20 transition-all duration-300 relative group">
            <div className="w-12 h-12 bg-cyan-500/5 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-cyan-500/15 transition-all text-cyan-400">
              <Music className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-serif italic mb-2 text-white">{t.feature3Title}</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              {t.feature3Desc}
            </p>
          </div>

          <div className="bg-zinc-950/40 border border-white/5 p-8 rounded-[2rem] hover:border-emerald-500/20 transition-all duration-300 relative group">
            <div className="w-12 h-12 bg-emerald-500/5 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-emerald-505/15 transition-all text-emerald-400">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-serif italic mb-2 text-white">{t.feature4Title}</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              {t.feature4Desc}
            </p>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="px-6 py-20 bg-black/40 relative">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-500/5 rounded-full blur-[110px] pointer-events-none" />
        <div className="max-w-6xl mx-auto space-y-12">
          
          <div className="text-center space-y-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.4em] text-fuchsia-500">{t.pricingSub}</p>
            <h2 className="text-3xl md:text-5xl font-serif italic text-white leading-tight">{t.pricingTitle}</h2>
            
            {/* Toggle Billing */}
            <div className="inline-flex items-center gap-1.5 p-1 bg-zinc-900 border border-white/5 rounded-xl text-[10px] font-mono uppercase tracking-widest pt-1 px-1 mt-6">
              <button 
                onClick={() => setBillingPeriod("monthly")}
                className={`px-4 py-2 rounded-lg transition-all ${billingPeriod === "monthly" ? "bg-fuchsia-500 text-white shadow font-medium" : "text-zinc-500"}`}
              >
                {t.monthlyBasis}
              </button>
              <button 
                onClick={() => setBillingPeriod("yearly")}
                className={`px-4 py-2 rounded-lg transition-all ${billingPeriod === "yearly" ? "bg-fuchsia-500 text-white shadow font-medium" : "text-zinc-500"}`}
              >
                {t.annualSave}
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch pt-6 text-left">
            
            {/* Spark Tier */}
            <div className="bg-zinc-950/60 border border-white/5 p-8 rounded-[2.5rem] flex flex-col justify-between relative group">
              <div className="space-y-6">
                <div className="space-y-1">
                  <h3 className="text-lg font-serif italic text-white">{t.sparkTitle}</h3>
                  <p className="text-[9px] font-mono uppercase tracking-widest text-zinc-500">{t.sparkSub}</p>
                </div>
                
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-light text-zinc-100">{t.sparkPrice}</span>
                  <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">{t.perMonth}</span>
                </div>
                
                <p className="text-xs text-zinc-400">
                  {t.sparkDesc}
                </p>

                <div className="w-full h-[1px] bg-white/5" />

                <ul className="space-y-3.5 text-xs text-zinc-350">
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-fuchsia-500 shrink-0" />
                    <span>{language === "hi" ? "रीयल-टाइम वॉयस रीस्पॉन्स" : "Real-time voice-to-voice stream"}</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-fuchsia-500 shrink-0" />
                    <span>{language === "hi" ? "जेमिनी कोर वॉयस प्रोफाइल" : "Gemini Core voice profile"}</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-fuchsia-500 shrink-0" />
                    <span>{language === "hi" ? "स्टैंडर्ड रिस्पांस टाइम" : "Standard response latency (80ms)"}</span>
                  </li>
                  <li className="flex items-center gap-2.5 opacity-40">
                    <Check className="w-4 h-4 text-zinc-600 shrink-0" />
                    <span>{language === "hi" ? "कोई स्थायी स्मृति (मेमोरी) नहीं" : "No Memory core saving capability"}</span>
                  </li>
                </ul>
              </div>

              <div className="pt-8">
                <button 
                  onClick={onLaunchApp}
                  className="w-full bg-zinc-900 hover:bg-zinc-800 text-white py-3 px-4 rounded-xl font-mono text-[10px] uppercase tracking-widest border border-white/5 transition-all"
                >
                  {t.activateNode}
                </button>
              </div>
            </div>

            {/* Neural Pro Tier */}
            <div className="bg-gradient-to-b from-zinc-950 to-[#0c0c0c] border border-fuchsia-500/20 p-8 rounded-[2.5rem] flex flex-col justify-between relative group shadow-[0_0_30px_rgba(236,72,153,0.05)]">
              {/* Most Popular Badge */}
              <div className="absolute top-0 right-8 -translate-y-1/2 bg-fuchsia-500 text-white px-3.5 py-1.5 rounded-full text-[9px] font-mono uppercase tracking-[0.2em] font-semibold shadow-lg">
                {t.neuralRecommended}
              </div>

              <div className="space-y-6">
                <div className="space-y-1">
                  <h3 className="text-xl font-serif italic text-white flex items-center gap-2">
                    {t.proTitle}
                  </h3>
                  <p className="text-[9px] font-mono uppercase tracking-widest text-fuchsia-400">{t.proSub}</p>
                </div>
                
                <div className="flex items-baseline gap-1">
                  <span className="text-5xl font-light text-zinc-100">
                    {billingPeriod === "monthly" ? t.proPriceMonthly : t.proPriceYearly}
                  </span>
                  <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">{t.perMonth}</span>
                </div>
                
                <p className="text-xs text-zinc-300">
                  {t.proDesc}
                </p>

                <div className="w-full h-[1px] bg-white/10" />

                <ul className="space-y-3.5 text-xs text-zinc-200">
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-fuchsia-400 shrink-0" />
                    <span className="font-semibold text-white">{language === "hi" ? "मेमोरी सेव करने का विकल्प" : "Full long-term memory save core"}</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-fuchsia-400 shrink-0" />
                    <span>{language === "hi" ? "हाई-पिरियोरिटी वॉयस रूटिंग" : "Priority speech routing stream"}</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-fuchsia-400 shrink-0" />
                    <span>{language === "hi" ? "सुरक्षित यूजर क्लाउड प्रोफाइल" : "Encrypted user cloud profiles"}</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-fuchsia-400 shrink-0" />
                    <span>{language === "hi" ? "अल्ट्रा-लो लेटेंसी (14ms रिस्पांस)" : "Latency optimized (14ms response)"}</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-fuchsia-400 shrink-0" />
                    <span>{language === "hi" ? "सक्रिय नखरा और टेलीमेट्री विश्लेषण" : "Interactive sass telemetry insights"}</span>
                  </li>
                </ul>
              </div>

              <div className="pt-8">
                <button 
                  onClick={onLaunchApp}
                  className="w-full bg-fuchsia-500 hover:bg-fuchsia-400 text-white py-3.5 px-4 rounded-xl font-mono text-[10px] uppercase tracking-widest transition-all shadow-[0_0_20px_rgba(236,72,153,0.3)] font-semibold"
                >
                  {t.activateProNow}
                </button>
              </div>
            </div>

            {/* Coil Enterprise */}
            <div className="bg-zinc-950/60 border border-white/5 p-8 rounded-[2.5rem] flex flex-col justify-between relative group">
              <div className="space-y-6">
                <div className="space-y-1">
                  <h3 className="text-lg font-serif italic text-white">{t.entTitle}</h3>
                  <p className="text-[9px] font-mono uppercase tracking-widest text-zinc-500">{t.entSub}</p>
                </div>
                
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-light text-zinc-100">
                    {billingPeriod === "monthly" ? t.entPriceMonthly : t.entPriceYearly}
                  </span>
                  <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">{t.perMonth}</span>
                </div>
                
                <p className="text-xs text-zinc-400">
                  {t.entDesc}
                </p>

                <div className="w-full h-[1px] bg-white/5" />

                <ul className="space-y-3.5 text-xs text-zinc-300">
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-fuchsia-500 shrink-0" />
                    <span>{language === "hi" ? "खुद की मर्जी का कस्टमाइज्ड व्यक्तित्व" : "Custom tailored personality system"}</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-fuchsia-500 shrink-0" />
                    <span>{language === "hi" ? "प्राइवेट और समर्पित API पाइपलाइन्स" : "Dedicated serverless API pipelines"}</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-fuchsia-500 shrink-0" />
                    <span>{language === "hi" ? "लॉगिन सुरक्षा और ऑडिट लॉग्स" : "SSO Authenticate + audit logs logs"}</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-fuchsia-500 shrink-0" />
                    <span>{language === "hi" ? "24/7 प्राथमिकता सपोर्ट" : "24/7 Priority Support engineering"}</span>
                  </li>
                </ul>
              </div>

              <div className="pt-8">
                <button 
                  onClick={() => alert(language === "hi" ? "सेल्स टीम सक्रिय की जा रही है..." : "Contacting sales matrix stream...")}
                  className="w-full bg-zinc-900 hover:bg-zinc-800 text-white py-3 px-4 rounded-xl font-mono text-[10px] uppercase tracking-widest border border-white/5 transition-all"
                >
                  {t.contactSales}
                </button>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Sassy Customer Testimonials */}
      <section className="px-6 py-20 max-w-6xl mx-auto space-y-12">
        <div className="text-center space-y-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.4em] text-fuchsia-500">{t.falloutSub}</p>
          <h2 className="text-2xl md:text-5xl font-serif italic text-white leading-tight">{t.falloutTitle}</h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6 text-left">
          {currentTestimonials.map((item, i) => (
            <div key={i} className="bg-zinc-950/40 border border-white/5 p-8 rounded-[2rem] space-y-6 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex gap-1 text-fuchsia-500">
                  {[1, 2, 3, 4, 5].map(starIdx => <Star key={starIdx} className="w-4 h-4 fill-current" />)}
                </div>
                <p className="italic font-serif text-sm text-zinc-300">
                  {item.text}
                </p>
              </div>
              <div className="flex items-center gap-3 pt-4">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-505 to-purple-600 bg-indigo-500 flex items-center justify-center font-bold text-xs text-white">
                  {item.name[0]}
                </div>
                <div className="font-mono text-[10px]">
                  <p className="text-white font-semibold">{item.name}</p>
                  <p className="text-zinc-500 uppercase tracking-wider">{item.title}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Sassy FAQ Accordion */}
      <section id="faq" className="px-6 py-20 max-w-4xl mx-auto space-y-12">
        <div className="text-center space-y-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.4em] text-fuchsia-500">{t.faqSub}</p>
          <h2 className="text-3xl md:text-5xl font-serif italic text-white">{t.faqTitle}</h2>
        </div>

        <div className="space-y-4 pt-6 text-left">
          {currentFaqs.map((item, index) => (
            <div 
              key={index} 
              className="bg-zinc-950/40 border border-white/5 rounded-2xl overflow-hidden transition-all duration-300 hover:border-white/10"
            >
              <button 
                onClick={() => setActiveFaq(activeFaq === index ? null : index)}
                className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none"
              >
                <span className="font-serif italic text-white text-md">{item.q}</span>
                <ChevronDown className={`w-4 h-4 text-zinc-500 transition-transform duration-300 ${activeFaq === index ? "rotate-180 text-fuchsia-500" : ""}`} />
              </button>
              
              <AnimatePresence initial={false}>
                {activeFaq === index && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="px-6 pb-6 pt-1 text-xs text-zinc-400 border-t border-white/5 leading-relaxed bg-black/20">
                      {item.a}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </section>

      {/* Startup Footer */}
      <footer className="border-t border-white/5 bg-black/60 pt-16 pb-12 px-6 text-left">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-fuchsia-500 to-indigo-600 flex items-center justify-center">
                <Zap className="w-4 h-4 text-white" />
              </div>
              <h4 className="font-serif italic text-white">Chimney AI</h4>
            </div>
            <p className="text-xs text-zinc-500 leading-relaxed">
              {language === "hi" 
                ? "गूगल जेमिनी लाइव स्ट्रीमिंग पाइपलाइन द्वारा संचालित सवेरा और नखरा फ्रेमवर्क उपलब्ध कराना।"
                : "Establishing a premium, low-latency sass framework powered by the Google Generative AI streaming pipeline."}
            </p>
          </div>

          <div>
            <h5 className="font-mono text-[9px] uppercase tracking-widest text-zinc-400 mb-4 font-bold">Workspace Nodes</h5>
            <ul className="space-y-2.5 text-xs text-zinc-500">
              <li><a href="#demo" className="hover:text-fuchsia-400">Stream Playground</a></li>
              <li><a href="#pricing" className="hover:text-fuchsia-400">Neural Pricing</a></li>
              <li><a href="#features" className="hover:text-fuchsia-400">Architect Pillars</a></li>
            </ul>
          </div>

          <div>
            <h5 className="font-mono text-[9px] uppercase tracking-widest text-zinc-400 mb-4 font-bold">Compliance Status</h5>
            <ul className="space-y-2.5 text-xs text-zinc-500">
              <li className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Zero-Trust Rules Ready</span>
              </li>
              <li><span className="text-zinc-600 uppercase text-[9px] font-mono">MD-SECURITY // ACTIVE</span></li>
              <li><span className="text-zinc-600 uppercase text-[9px] font-mono">LATENCY_CORE // STANDBY</span></li>
            </ul>
          </div>

          <div>
            <h5 className="font-mono text-[9px] uppercase tracking-widest text-zinc-400 mb-4 font-bold">Secure Signal License</h5>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Chimney OS Licensure matrix under Apache-2.0 protocols. Deep link telemetry operations active.
            </p>
          </div>
        </div>

        <div className="max-w-6xl mx-auto border-t border-white/5 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-[10px] text-zinc-600 font-mono">
            © {new Date().getFullYear()} Chimney Neural Networks Inc. All rights reserved. Registered companion OS.
          </p>
          <div className="flex gap-4 text-[10px] text-zinc-600 font-mono uppercase tracking-wider">
            <a href="#" className="hover:text-white">Privacy Node</a>
            <span>//</span>
            <a href="#" className="hover:text-white">Security Specs</a>
          </div>
        </div>
      </footer>
    </div>
  );
};
