"use client";

import { useState, useRef, useEffect, useCallback } from "react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const fetchStream = useCallback(async (apiMessages: Message[], userCount: number) => {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: apiMessages, userMessageCount: userCount }),
    });

    if (!res.ok || !res.body) throw new Error("Stream failed");

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let text = "";

    setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value, { stream: true });
      text += chunk;
      setMessages((prev) => {
        const copy = [...prev];
        copy[copy.length - 1] = { role: "assistant", content: text };
        return copy;
      });
    }
  }, []);

  // Agentka zahajuje konverzaci hned po načtení
  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    setLoading(true);
    fetchStream([{ role: "user", content: "__START__" }], 0)
      .catch(() => {
        setMessages([{
          role: "assistant",
          content: "Ahoj! Jsem Analise Inspire. Jak se jmenuješ a čemu se věnuješ?",
        }]);
      })
      .finally(() => setLoading(false));
  }, [fetchStream]);

  const autoResize = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 160) + "px";
  };

  const sendMessage = async () => {
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const userMessage: Message = { role: "user", content: trimmed };
    const updatedVisible = [...messages, userMessage];
    setMessages(updatedVisible);
    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    setLoading(true);

    const userCount = updatedVisible.filter((m) => m.role === "user").length;

    // Vždy přidáme skrytý __START__ jako první zprávu aby API mělo správný context
    const apiMessages: Message[] = [
      { role: "user", content: "__START__" },
      ...messages,
      userMessage,
    ];

    try {
      await fetchStream(apiMessages, userCount);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Omlouvám se, nastala chyba. Zkuste to prosím znovu." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div
      className="flex flex-col h-full"
      style={{ background: "#fffbdf", fontFamily: "var(--font-montserrat), Montserrat, sans-serif", color: "#36227e", fontSize: "16px" }}
    >
      {/* Header */}
      <header
        className="flex items-center justify-between px-6 py-4"
        style={{ background: "#36227e" }}
      >
        <div>
          <h1 className="text-white font-bold text-lg leading-tight tracking-widest">
            ANALISE INSPIRE
          </h1>
          <p className="text-white/70 text-sm font-medium">AI Agentka pro Funnel Prodej</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-white/70 text-xs">Online</span>
        </div>
      </header>

      {/* Zprávy */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className="px-4 py-3 text-base leading-relaxed whitespace-pre-wrap shadow-sm"
              style={
                msg.role === "user"
                  ? {
                      maxWidth: "65%",
                      background: "#36227e",
                      color: "white",
                      borderRadius: "18px 18px 4px 18px",
                    }
                  : {
                      maxWidth: "65%",
                      background: "white",
                      color: "#36227e",
                      border: "1.5px solid #36227e",
                      borderRadius: "18px 18px 18px 4px",
                      textAlign: "left",
                    }
              }
            >
              {msg.role === "assistant"
                ? msg.content.split(/(https?:\/\/[^\s]+)/g).map((part, j) =>
                    /^https?:\/\//.test(part) ? (
                      <a
                        key={j}
                        href={part}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: "#36227e", fontWeight: 700, textDecoration: "underline" }}
                      >
                        {part}
                      </a>
                    ) : (
                      part
                    )
                  )
                : msg.content}
              {msg.role === "assistant" && msg.content === "" && loading && (
                <span className="inline-flex gap-1 items-center">
                  <span className="w-2 h-2 rounded-full animate-bounce" style={{ background: "#36227e", animationDelay: "0ms" }} />
                  <span className="w-2 h-2 rounded-full animate-bounce" style={{ background: "#36227e", animationDelay: "150ms" }} />
                  <span className="w-2 h-2 rounded-full animate-bounce" style={{ background: "#36227e", animationDelay: "300ms" }} />
                </span>
              )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-4 py-4" style={{ borderTop: "1.5px solid #36227e33", background: "#fffbdf" }}>
        <div style={{ maxWidth: "720px", margin: "0 auto" }}>
        <div
          className="flex items-end gap-2 bg-white rounded-2xl px-4 py-3"
          style={{ border: "1.5px solid #36227e55", boxShadow: "0 1px 4px #36227e11" }}
        >
          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={(e) => { setInput(e.target.value); autoResize(); }}
            onKeyDown={handleKeyDown}
            placeholder="Napište zprávu…"
            className="flex-1 bg-transparent text-base resize-none outline-none leading-relaxed"
            style={{ color: "#36227e", maxHeight: "160px" }}
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim() || loading}
            className="w-9 h-9 rounded-full flex items-center justify-center text-white disabled:opacity-30 transition-colors shrink-0"
            style={{ background: "#36227e" }}
            aria-label="Odeslat"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </div>
        <p className="text-center text-xs mt-2" style={{ color: "#36227e88" }}>
          Funnel.in(ovace) © Vladi Vavrouškové
        </p>
        </div>
      </div>
    </div>
  );
}
