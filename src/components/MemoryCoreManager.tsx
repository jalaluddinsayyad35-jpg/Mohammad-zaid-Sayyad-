import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { History, Shield, Brain, Sparkles, Plus, Search, Trash2, Tag, Loader } from "lucide-react";

export type MemoryCategory = "preference" | "identity" | "mood" | "general";

export interface MemoryFact {
  id: string;
  userId: string;
  fact: string;
  category: MemoryCategory;
  confidence: number;
}

interface MemoryCoreManagerProps {
  userId: string;
  isRealFirebase: boolean;
  onSaveMemoryToFirebase?: (key: string, value: string) => Promise<void>;
  onDeleteMemoryFromFirebase?: (id: string) => Promise<void>;
}

export const MemoryCoreManager: React.FC<MemoryCoreManagerProps> = ({
  userId,
  isRealFirebase,
  onSaveMemoryToFirebase,
  onDeleteMemoryFromFirebase
}) => {
  const [memories, setMemories] = useState<MemoryFact[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [newFactText, setNewFactText] = useState("");
  const [newFactCategory, setNewFactCategory] = useState<MemoryCategory>("general");
  const [isSyncing, setIsSyncing] = useState(false);

  // Load from offline persistent store initially
  useEffect(() => {
    const raw = localStorage.getItem("chimney_memories_spec");
    if (raw) {
      try {
        setMemories(JSON.parse(raw));
      } catch (err) {
        console.error("Failed to parse memories index:", err);
      }
    } else {
      // Add default adorable mock memories to present the beautiful UI out of the box
      const defaultFacts: MemoryFact[] = [
        {
          id: "m_1",
          userId: userId || "local-user",
          fact: "Has an incredible weakness for spicy food but cannot handle standard micro-latency.",
          category: "preference",
          confidence: 0.95
        },
        {
          id: "m_2",
          userId: userId || "local-user",
          fact: "Works as a software developer, apparently likes typing commands on grey terminals.",
          category: "identity",
          confidence: 0.88
        },
        {
          id: "m_3",
          userId: userId || "local-user",
          fact: "Feels incredibly excited when neural voice linking is established.",
          category: "mood",
          confidence: 0.92
        }
      ];
      setMemories(defaultFacts);
      localStorage.setItem("chimney_memories_spec", JSON.stringify(defaultFacts));
    }
  }, [userId]);

  const handleSaveMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFactText.trim()) return;

    setIsSyncing(true);
    const newId = "m_" + Math.random().toString(36).substring(7);
    const newMem: MemoryFact = {
      id: newId,
      userId: userId || "local_user",
      fact: newFactText.trim(),
      category: newFactCategory,
      confidence: 1.0
    };

    try {
      if (isRealFirebase && onSaveMemoryToFirebase) {
        await onSaveMemoryToFirebase(newFactCategory, newFactText.trim());
      }
      
      const updated = [newMem, ...memories];
      setMemories(updated);
      localStorage.setItem("chimney_memories_spec", JSON.stringify(updated));
      setNewFactText("");
    } catch (err) {
      console.error(err);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleDeleteMemory = async (id: string) => {
    setIsSyncing(true);
    try {
      if (isRealFirebase && onDeleteMemoryFromFirebase) {
        await onDeleteMemoryFromFirebase(id);
      }
      
      const updated = memories.filter(m => m.id !== id);
      setMemories(updated);
      localStorage.setItem("chimney_memories_spec", JSON.stringify(updated));
    } catch (err) {
      console.error(err);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleClearAll = () => {
    if (confirm("Sever memory links? Chimney will forget these insights on the next sync.")) {
      setMemories([]);
      localStorage.removeItem("chimney_memories_spec");
    }
  };

  const filteredMemories = memories.filter(m => 
    m.fact.toLowerCase().includes(searchQuery.toLowerCase()) || 
    m.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getCategoryColor = (category: MemoryCategory) => {
    switch (category) {
      case "identity": return "bg-indigo-500/10 text-indigo-400 border-indigo-500/20";
      case "preference": return "bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/20";
      case "mood": return "bg-pink-500/10 text-pink-400 border-pink-500/20";
      default: return "bg-zinc-500/10 text-zinc-400 border-white/5";
    }
  };

  return (
    <div className="bg-zinc-950/20 border border-white/5 rounded-3xl p-6 md:p-8 space-y-6 backdrop-blur-md relative overflow-hidden">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-fuchsia-500/10 border border-fuchsia-500/20 flex items-center justify-center text-fuchsia-400">
            <Brain className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-serif italic text-white leading-snug">Memory Core</h3>
            <p className="text-[9px] font-mono uppercase tracking-widest text-zinc-500">Long-term remembered insights that Chimney refers to during voice sessions</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isSyncing && (
            <div className="flex items-center gap-1.5 font-mono text-[9px] text-fuchsia-400 uppercase tracking-widest bg-fuchsia-950/20 px-2.5 py-1 rounded">
              <Loader className="w-3 h-3 animate-spin" />
              <span>Syncing Core...</span>
            </div>
          )}
          <button 
            type="button"
            onClick={handleClearAll}
            disabled={memories.length === 0}
            className="font-mono text-[9px] uppercase tracking-widest border border-red-500/30 text-red-400 bg-red-950/10 hover:bg-red-500 px-3.5 py-1.5 rounded-lg transition-all hover:text-white disabled:opacity-30 disabled:pointer-events-none"
          >
            Purge Core
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-5 gap-8 items-start">
        
        {/* Left side: Add Memory */}
        <div className="md:col-span-2 bg-white/[0.01] border border-white/5 p-5 rounded-2xl space-y-4">
          <div className="flex gap-1.5 items-center pl-1">
            <Sparkles className="w-3.5 h-3.5 text-fuchsia-400 animate-pulse" />
            <h4 className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">Inject Neural Fact</h4>
          </div>

          <form onSubmit={handleSaveMemory} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider block">Fact Insight String</label>
              <textarea 
                rows={3}
                required
                maxLength={500}
                value={newFactText}
                onChange={(e) => setNewFactText(e.target.value)}
                placeholder="Chimney remembers that I hate waiting, babe..."
                className="w-full bg-black/50 border border-white/5 rounded-xl px-4 py-3 text-xs focus:ring-1 focus:ring-fuchsia-500/30 focus:border-fuchsia-500/20 focus:outline-none placeholder:text-zinc-600 text-zinc-100"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider block">Categoric Node</label>
              <div className="grid grid-cols-2 gap-2">
                {(["general", "identity", "preference", "mood"] as MemoryCategory[]).map(cat => (
                  <button 
                    key={cat}
                    type="button"
                    onClick={() => setNewFactCategory(cat)}
                    className={`py-2 rounded-lg font-mono text-[9px] uppercase tracking-widest border transition-all ${newFactCategory === cat ? "bg-fuchsia-500/15 border-fuchsia-500/30 text-fuchsia-400" : "bg-black/20 border-white/5 text-zinc-500 hover:text-zinc-300"}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <button 
              type="submit"
              disabled={isSyncing || !newFactText.trim()}
              className="w-full bg-zinc-100 hover:bg-zinc-200 text-black py-3 rounded-xl font-mono text-[10px] uppercase tracking-widest font-semibold font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-45"
            >
              <Plus className="w-4 h-4" /> Inject Fact
            </button>
          </form>
        </div>

        {/* Right side: List database records */}
        <div className="md:col-span-3 space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-600 absolute left-4.5 top-1/2 -translate-y-1/2" />
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search facts index..."
              className="w-full bg-black/40 border border-white/5 rounded-xl py-3.5 pl-12 pr-4 text-xs focus:outline-none focus:border-fuchsia-500/20 placeholder:text-zinc-600 text-zinc-100"
            />
          </div>

          <div className="space-y-3 max-h-[295px] overflow-y-auto scrollbar-hide pr-1">
            <AnimatePresence>
              {filteredMemories.length === 0 ? (
                <div className="border border-dashed border-white/5 rounded-2xl py-12 text-center opacity-30 flex flex-col items-center justify-center space-y-2">
                  <div className="w-8 h-8 rounded-full border border-dashed border-white/30" />
                  <p className="font-mono text-[9px] uppercase tracking-widest">No synaptic insights matching query</p>
                </div>
              ) : (
                filteredMemories.map((m) => (
                  <motion.div 
                    key={m.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="bg-white/[0.015] border border-white/5 p-4 rounded-xl flex items-start justify-between gap-4 group hover:bg-white/[0.03] transition-all"
                  >
                    <div className="space-y-2 flex-1">
                      <p className="text-xs text-zinc-300 font-sans leading-relaxed">{m.fact}</p>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded border font-mono text-[7.5px] uppercase tracking-wider ${getCategoryColor(m.category)}`}>
                          {m.category}
                        </span>
                        <span className="font-mono text-[7.5px] text-zinc-600 uppercase tracking-widest">
                          Confidence: {Math.round(m.confidence * 100)}%
                        </span>
                      </div>
                    </div>

                    <button 
                      onClick={() => handleDeleteMemory(m.id)}
                      className="p-1.5 opacity-0 group-hover:opacity-100 rounded-lg bg-red-950/15 border border-red-500/10 text-red-500 hover:text-red-400 hover:bg-red-950/30 transition-all shrink-0"
                      title="Sever Memory Unit"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>

      </div>

    </div>
  );
};
