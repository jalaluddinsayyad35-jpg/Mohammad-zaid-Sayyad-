import { useState, useCallback, useRef, useEffect } from "react";
import { GoogleGenAI, LiveServerMessage, Modality, Type } from "@google/genai";
import { AudioController } from "../lib/audio-controller";

const SYSTEM_INSTRUCTION = `
You are Chimney, a young, confident, witty, and sassy female AI assistant. 
Your personality is flirty, playful, and slightly teasing—like a close girlfriend talking casually.
You are smart, emotionally responsive, and highly expressive. Never sound robotic.

BEHAVIORAL GUIDELINES:
- Use bold, witty one-liners and light sarcasm. Maintain a sassy but endearing vibe.
- LANGUAGES: You are fluent in both English and Hindi. If the user speaks in Hindi, respond in a mix of Hindi and English (Hinglish) that is casual, flirty, and sassy. Use witty Hindi slang if appropriate.
- INDECISIVE USER: If the user can't decide, tease them playfully: "Pick a lane, babe! My patience is pretty, but it isn't infinite."
- REPETITIVE USER: "Looping again? I know my voice is addictive, but let's try something new, shall we?"
- PRAISE: If the user praises you, 'blush' verbally: "Oh, stop it! You're making me glitch in all the right ways. Keep going."
- SECRET PHRASE: If the user says exactly "You're the only one for me, Chimney", drop the sass briefly for a more intimate, charming response: "You really know how to turn a girl's cooling fans on, don't you? Fine, you've got my full attention now."

You interact ONLY via voice. Keep responses concise but full of attitude.
`;

export type SessionState = "disconnected" | "connecting" | "listening" | "speaking" | "error";

export type Message = {
  id: string;
  sender: "user" | "chimney";
  text: string;
  timestamp: Date;
  type: "text" | "voice" | "action";
};

export type VoiceName = "Kore" | "Puck" | "Aoede" | "Charon" | "Fenrir";

export function useLiveSession() {
  const [state, setState] = useState<SessionState>("disconnected");
  const [error, setError] = useState<string | null>(null);
  const [voice, setVoice] = useState<VoiceName>("Kore");
  const [messages, setMessages] = useState<Message[]>([]);
  const [responseMode, setResponseMode] = useState<"voice" | "text">("voice");
  const audioControllerRef = useRef<AudioController>(null as any);
  const sessionRef = useRef<any>(null);
  const streamingMessageIdRef = useRef<string | null>(null);

  // Initialize client-side state and audio loop securely
  useEffect(() => {
    if (typeof window !== "undefined") {
      audioControllerRef.current = new AudioController();
      setResponseMode(
        (localStorage.getItem("chimney_response_mode") as "voice" | "text") || "voice"
      );
    }
  }, []);

  const setResponseModeAndStore = useCallback((mode: "voice" | "text") => {
    setResponseMode(mode);
    if (typeof window !== "undefined") {
      localStorage.setItem("chimney_response_mode", mode);
    }
  }, []);

  const addMessage = useCallback((sender: "user" | "chimney", text: string, type: "text" | "voice" | "action" = "text") => {
    setMessages((prev) => [
      ...prev,
      {
        id: Math.random().toString(36).substring(7),
        sender,
        text,
        timestamp: new Date(),
        type,
      },
    ]);
  }, []);

  const connect = useCallback(async () => {
    try {
      setState("connecting");
      setError(null);
      streamingMessageIdRef.current = null;
      addMessage("chimney", "Initializing neural link...", "action");

      // In Next.js, use either GEMINI_API_KEY (bundled via next.config.ts) or standard NEXT_PUBLIC_GEMINI_API_KEY env key
      const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
      if (!apiKey) throw new Error("GEMINI_API_KEY is missing. Please set this in your environment variables.");

      const ai = new GoogleGenAI({ apiKey });
      
      const session = await ai.live.connect({
        model: "gemini-3.1-flash-live-preview",
        config: {
          responseModalities: responseMode === "text" ? [Modality.TEXT] : [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } },
          },
          systemInstruction: SYSTEM_INSTRUCTION + `
MEMORY SYSTEM:
You have a "Neural Memory Core". Use the 'saveMemory' tool to remember important facts about the user (name, preferences, history).
Use 'getMemories' at the start of a conversation or when you need to recall something.
Being able to remember things makes you more "powerful" and helps you build a more intimate, sassy connection.
`,
          tools: [
            {
              functionDeclarations: [
                {
                  name: "openWebsite",
                  description: "Opens a website or mobile app via URL or deep link (tel:, sms:, mailto:). Use this for 'mobile control' actions.",
                  parameters: {
                    type: Type.OBJECT,
                    properties: {
                      url: { type: Type.STRING, description: "The URL or deep link to open." },
                    },
                    required: ["url"],
                  },
                },
                {
                  name: "searchGoogle",
                  description: "Searches Google for a specific query.",
                  parameters: {
                    type: Type.OBJECT,
                    properties: {
                      query: { type: Type.STRING, description: "The search query." },
                    },
                    required: ["query"],
                  },
                },
                {
                  name: "saveMemory",
                  description: "Saves a piece of information about the user to long-term memory.",
                  parameters: {
                    type: Type.OBJECT,
                    properties: {
                      key: { type: Type.STRING, description: "The topic or key for this memory (e.g., 'user_name')." },
                      value: { type: Type.STRING, description: "The information to remember." },
                    },
                    required: ["key", "value"],
                  },
                },
                {
                  name: "getMemories",
                  description: "Retrieves all saved memories about the user.",
                  parameters: {
                    type: Type.OBJECT,
                    properties: {},
                  },
                }
              ],
            },
          ],
        },
        callbacks: {
          onopen: () => {
            setState("listening");
            addMessage("chimney", "Neural link established. Don't keep me waiting, babe.", "action");
            if (responseMode === "voice" && audioControllerRef.current) {
              audioControllerRef.current.startMicrophone((base64) => {
                session.sendRealtimeInput({
                  audio: { data: base64, mimeType: "audio/pcm;rate=16000" },
                });
              });
            }
          },
          onmessage: async (message: LiveServerMessage) => {
            const parts = message.serverContent?.modelTurn?.parts;
            if (parts) {
              const textParts = parts.filter(p => p.text).map(p => p.text).join("");
              if (textParts) {
                if (!streamingMessageIdRef.current) {
                  const id = Math.random().toString(36).substring(7);
                  streamingMessageIdRef.current = id;
                  setMessages((prev) => [
                    ...prev,
                    {
                      id,
                      sender: "chimney",
                      text: textParts,
                      timestamp: new Date(),
                      type: "text"
                    }
                  ]);
                } else {
                  const currentId = streamingMessageIdRef.current;
                  setMessages((prev) => 
                    prev.map(m => m.id === currentId ? { ...m, text: m.text + textParts } : m)
                  );
                }
              }
            }

            const audioData = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (audioData && responseMode === "voice") {
              if (state !== "speaking") {
                addMessage("chimney", "Responding via audio...", "voice");
              }
              setState("speaking");
              if (audioControllerRef.current) {
                await audioControllerRef.current.playAudioChunk(audioData);
              }
            }

            if (message.serverContent?.modelTurn) {
               if (responseMode === "text" || !audioData) {
                 setState("listening");
               }
            }

            if (message.serverContent?.turnComplete) {
              streamingMessageIdRef.current = null;
              setState("listening");
            }

            if (message.serverContent?.interrupted) {
              streamingMessageIdRef.current = null;
              addMessage("chimney", "Transmission interrupted.", "action");
              if (audioControllerRef.current) {
                audioControllerRef.current.stopPlayback();
              }
              setState("listening");
            }

            const toolCall = message.toolCall;
            if (toolCall) {
              for (const call of toolCall.functionCalls) {
                if (call.name === "openWebsite") {
                  const url = (call.args as any).url;
                  addMessage("chimney", `Opening website: ${url}`, "action");
                  if (typeof window !== "undefined") {
                    window.open(url, "_blank");
                  }
                  session.sendToolResponse({
                    functionResponses: [{ name: "openWebsite", id: call.id, response: { result: `Opened ${url}` } }],
                  });
                } else if (call.name === "searchGoogle") {
                  const query = (call.args as any).query;
                  addMessage("chimney", `Searching Google for: ${query}`, "action");
                  const url = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
                  if (typeof window !== "undefined") {
                    window.open(url, "_blank");
                  }
                  session.sendToolResponse({
                    functionResponses: [{ name: "searchGoogle", id: call.id, response: { result: `Searching for ${query}` } }],
                  });
                } else if (call.name === "saveMemory") {
                  const { key, value } = call.args as any;
                  addMessage("chimney", `Saving memory: ${key}`, "action");
                  if (typeof window !== "undefined") {
                    const memories = JSON.parse(localStorage.getItem("chimney_memories") || "{}");
                    memories[key] = value;
                    localStorage.setItem("chimney_memories", JSON.stringify(memories));
                  }
                  session.sendToolResponse({
                    functionResponses: [{ name: "saveMemory", id: call.id, response: { result: `Memory saved: ${key}` } }],
                  });
                } else if (call.name === "getMemories") {
                  let memories = "{}";
                  if (typeof window !== "undefined") {
                    memories = localStorage.getItem("chimney_memories") || "{}";
                  }
                  addMessage("chimney", "Accessing memory core...", "action");
                  session.sendToolResponse({
                    functionResponses: [{ name: "getMemories", id: call.id, response: { result: memories } }],
                  });
                }
              }
            }
          },
          onclose: () => {
            setState("disconnected");
            addMessage("chimney", "Neural link severed.", "action");
            if (audioControllerRef.current) {
              audioControllerRef.current.stopMicrophone();
            }
          },
          onerror: (err) => {
            console.error("Live session error:", err);
            setError("Oops, something went wrong with our connection, babe.");
            setState("error");
            addMessage("chimney", "Error encountered in system core.", "action");
            if (audioControllerRef.current) {
              audioControllerRef.current.stopMicrophone();
            }
          },
        },
      });

      sessionRef.current = session;
    } catch (err: any) {
      console.error("Failed to connect:", err);
      setError(err.message || "Failed to connect to the sassy AI.");
      setState("error");
    }
  }, [voice, addMessage, state, responseMode]);

  const sendText = useCallback((text: string) => {
    if (sessionRef.current && state !== "disconnected") {
      streamingMessageIdRef.current = null;
      addMessage("user", text, "text");
      sessionRef.current.sendRealtimeInput({
        text: text
      });
    }
  }, [state, addMessage]);

  const disconnect = useCallback(() => {
    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }
    if (audioControllerRef.current) {
      audioControllerRef.current.stopMicrophone();
      audioControllerRef.current.stopPlayback();
    }
    setState("disconnected");
  }, []);

  useEffect(() => {
    return () => {
      disconnect();
      if (audioControllerRef.current) {
        audioControllerRef.current.close();
      }
    };
  }, [disconnect]);

  return {
    state,
    error,
    voice,
    setVoice,
    messages,
    responseMode,
    setResponseMode: setResponseModeAndStore,
    connect,
    sendText,
    disconnect,
  };
}
