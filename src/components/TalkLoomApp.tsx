"use client";

import { useEffect, useRef, useState } from "react";
import type { ChatBubble, FeedEntry, TabKey, ThreadItem } from "@/lib/store";

const TABS: TabKey[] = ["Chat", "Post", "Call", "Status", "Reels", "Videos"];

export default function TalkLoomApp({
  initialThreads,
  initialMessages,
  initialEntries,
}: {
  initialThreads: ThreadItem[];
  initialMessages: ChatBubble[];
  initialEntries: FeedEntry[];
}) {
  const [activeTab, setActiveTab] = useState<TabKey>("Chat");
  const [threads, setThreads] = useState<ThreadItem[]>(initialThreads);
  const [activeThreadId, setActiveThreadId] = useState<string>(initialThreads[0]?.id || "t1");
  const [messages, setMessages] = useState<ChatBubble[]>(initialMessages);
  const [entries, setEntries] = useState<FeedEntry[]>(initialEntries);
  const [typeInput, setTypeInput] = useState("");
  const [callState, setCallState] = useState<"idle" | "voice" | "video">("idle");
  const [callSeconds, setCallSeconds] = useState(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const activeThread = threads.find((t) => t.id === activeThreadId) || threads[0];

  useEffect(() => {
    const interval = setInterval(async () => {
      const res = await fetch("/api/live", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setThreads(data.threads);
        setMessages(data.messages);
        setEntries(data.entries);
      }
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (callState === "idle") {
      setCallSeconds(0);
      return;
    }
    const timer = setInterval(() => setCallSeconds((s) => s + 1), 1000);
    if (callState === "video" && navigator.mediaDevices?.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({ video: true, audio: false })
        .then((stream) => {
          if (videoRef.current) videoRef.current.srcObject = stream;
        })
        .catch(() => {});
    }
    return () => {
      clearInterval(timer);
      if (videoRef.current?.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach((t) => t.stop());
      }
    };
  }, [callState]);

  async function handleTypeSubmit(e: React.FormEvent) {
    e.preventDefault();
    const text = typeInput.trim();
    if (!text) return;
    setTypeInput("");

    if (activeTab === "Chat" || activeTab === "Call") {
      const res = await fetch("/api/live", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "chat", threadId: activeThreadId, sender: "You", text }),
      });
      if (res.ok) {
        const { message } = await res.json();
        setMessages((prev) => [...prev, message]);
      }
    } else {
      const res = await fetch("/api/live", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "entry", tab: activeTab, threadId: activeThreadId, author: "You", body: text }),
      });
      if (res.ok) {
        const { entry } = await res.json();
        setEntries((prev) => [entry, ...prev]);
      }
    }
  }

  async function handleLike(id: string) {
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, likes: e.likes + 1 } : e)));
    await fetch("/api/live", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "like", id }),
    });
  }

  const formatTimer = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  const threadMessages = messages.filter((m) => m.threadId === activeThreadId);
  const tabEntries = entries.filter((e) => e.tab === activeTab);

  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col justify-between gap-3 p-3 md:p-5">
      <div className="aero-frame flex flex-1 flex-col gap-3 p-3 md:p-4">
        <div className="grid flex-1 grid-cols-1 gap-3 md:grid-cols-12">
          <aside className="aero-left-pane flex flex-col divide-y divide-slate-900/20 overflow-hidden md:col-span-4">
            <div className="flex items-center justify-between bg-white/45 px-3.5 py-2.5">
              <div className="flex items-center gap-2">
                <span className="inline-block h-3.5 w-3.5 rounded-full border border-sky-900/50 bg-gradient-to-b from-sky-200 via-sky-500 to-blue-800 shadow" />
                <span className="text-sm font-extrabold tracking-tight text-slate-900">TalkLoom</span>
              </div>
              <span className="rounded-full border border-emerald-800/40 bg-emerald-400/35 px-2 py-0.5 text-[10px] font-bold text-emerald-950">
                ● LIVE
              </span>
            </div>

            {threads.map((item) => {
              const selected = item.id === activeThreadId;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveThreadId(item.id)}
                  className={`flex items-center justify-between px-3.5 py-3.5 text-left transition ${
                    selected
                      ? "bg-gradient-to-r from-sky-400/45 via-sky-300/30 to-transparent shadow-inner"
                      : "hover:bg-white/40"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      style={{
                        background: `radial-gradient(circle at 35% 30%, #ffffffcc, ${item.orbColor} 60%, #082f49 100%)`,
                      }}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-900/40 text-xs font-extrabold text-white shadow-md"
                    >
                      {item.name[0]}
                    </span>
                    <div>
                      <p className="text-xs font-extrabold text-slate-900">{item.name}</p>
                      <p className="line-clamp-1 text-[11px] text-slate-700">{item.subtitle}</p>
                    </div>
                  </div>
                  {item.badge !== "0" && (
                    <span className="aqua-btn px-2 py-0.5 text-[10px]">{item.badge}</span>
                  )}
                </button>
              );
            })}
          </aside>

          <section className="aero-right-capsule flex min-h-[460px] flex-col justify-between md:col-span-8">
            <header className="capsule-call-header flex items-center justify-between px-5 py-3">
              <div>
                <h2 className="text-sm font-extrabold text-slate-900">{activeThread?.name}</h2>
                <p className="text-[11px] font-medium text-slate-700">
                  {activeTab} Mode • {activeThread?.online ? "Connected" : "Away"}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {callState === "idle" ? (
                  <>
                    <button
                      onClick={() => setCallState("voice")}
                      className="aqua-green-btn px-3.5 py-1.5 text-xs"
                    >
                      📞 Call
                    </button>
                    <button
                      onClick={() => setCallState("video")}
                      className="aqua-btn px-3.5 py-1.5 text-xs"
                    >
                      🎥 Video Call
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setCallState("idle")}
                    className="rounded-full border border-red-900 bg-gradient-to-b from-rose-400 to-red-700 px-3.5 py-1.5 text-xs font-bold text-white shadow"
                  >
                    End Call ({formatTimer(callSeconds)})
                  </button>
                )}
              </div>
            </header>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {callState !== "idle" && (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-sky-900/35 bg-slate-950/80 p-4 text-white shadow-inner">
                  {callState === "video" ? (
                    <video
                      ref={videoRef}
                      autoPlay
                      muted
                      playsInline
                      className="h-44 w-full max-w-sm rounded-xl border border-white/30 object-cover"
                    />
                  ) : (
                    <div className="flex h-20 w-20 animate-pulse items-center justify-center rounded-full bg-gradient-to-b from-sky-300 to-blue-700 text-xl font-extrabold shadow-lg">
                      {activeThread?.name[0]}
                    </div>
                  )}
                  <p className="mt-2 text-xs font-bold text-sky-200">
                    Live {callState === "video" ? "Video" : "Voice"} Call with {activeThread?.name} • {formatTimer(callSeconds)}
                  </p>
                </div>
              )}

              {(activeTab === "Chat" || activeTab === "Call") && (
                <div className="space-y-2.5">
                  {threadMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${msg.mine ? "items-end" : "items-start"}`}
                    >
                      <div
                        className={`max-w-[78%] rounded-2xl px-3.5 py-2 text-xs shadow ${
                          msg.mine
                            ? "border border-sky-800/40 bg-gradient-to-b from-sky-400/85 to-blue-600/90 text-white"
                            : "border border-slate-900/20 bg-white/85 text-slate-900"
                        }`}
                      >
                        <p className="font-medium leading-relaxed">{msg.text}</p>
                        <span
                          className={`mt-1 block text-[10px] ${
                            msg.mine ? "text-sky-100" : "text-slate-500"
                          }`}
                        >
                          {msg.sender} • {msg.time}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab !== "Chat" && activeTab !== "Call" && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {tabEntries.map((item) => (
                    <article
                      key={item.id}
                      className="flex flex-col justify-between rounded-2xl border border-slate-900/25 bg-white/80 p-3 shadow-sm"
                    >
                      <div>
                        <div
                          style={{ background: item.gradient }}
                          className="mb-2.5 flex h-28 items-end rounded-xl border border-slate-900/25 p-2.5 text-[11px] font-extrabold text-white shadow-inner"
                        >
                          {item.tab} • {item.author}
                        </div>
                        <h3 className="text-xs font-extrabold text-slate-900">{item.title}</h3>
                        <p className="mt-1 text-xs text-slate-700">{item.body}</p>
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-[10px] text-slate-500">{item.time}</span>
                        <button
                          onClick={() => handleLike(item.id)}
                          className="liquid-glass-btn px-2.5 py-1 text-[11px] font-bold text-sky-900"
                        >
                          ♥ {item.likes}
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>

            <form onSubmit={handleTypeSubmit} className="capsule-type-footer flex items-center gap-2 px-4 py-3">
              <input
                type="text"
                value={typeInput}
                onChange={(e) => setTypeInput(e.target.value)}
                placeholder={
                  activeTab === "Chat" || activeTab === "Call"
                    ? `TYPE a live message to ${activeThread?.name}...`
                    : `TYPE to publish a new ${activeTab}...`
                }
                className="aqua-input flex-1 px-4 py-2 text-xs font-medium text-slate-900 outline-none"
              />
              <button type="submit" className="aqua-btn px-5 py-2 text-xs">
                Send
              </button>
            </form>
          </section>
        </div>

        <nav className="aero-dock grid grid-cols-3 divide-x divide-slate-900/25 overflow-hidden sm:grid-cols-6">
          {TABS.map((tab) => {
            const isCurrent = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-3 text-center text-xs font-extrabold tracking-wide transition ${
                  isCurrent
                    ? "bg-gradient-to-b from-sky-400 via-blue-600 to-blue-700 text-white shadow-inner"
                    : "text-slate-900 hover:bg-white/55"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </nav>
      </div>
    </main>
  );
}
