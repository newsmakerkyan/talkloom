export type TabKey = "Chat" | "Post" | "Call" | "Status" | "Reels" | "Videos";

export interface ThreadItem {
  id: string;
  name: string;
  subtitle: string;
  badge: string;
  online: boolean;
  orbColor: string;
}

export interface ChatBubble {
  id: string;
  threadId: string;
  sender: string;
  text: string;
  time: string;
  mine: boolean;
}

export interface FeedEntry {
  id: string;
  tab: "Post" | "Status" | "Reels" | "Videos";
  threadId: string;
  author: string;
  title: string;
  body: string;
  gradient: string;
  likes: number;
  time: string;
}

interface TalkLoomMemory {
  threads: ThreadItem[];
  messages: ChatBubble[];
  entries: FeedEntry[];
}

const g = globalThis as unknown as { __TALKLOOM_LIVE__?: TalkLoomMemory };

if (!g.__TALKLOOM_LIVE__) {
  g.__TALKLOOM_LIVE__ = {
    threads: [
      { id: "t1", name: "Aarav Mehta", subtitle: "Online • Voice Ready", badge: "2", online: true, orbColor: "#0284c7" },
      { id: "t2", name: "Design Lounge", subtitle: "14 members active", badge: "5", online: true, orbColor: "#10b981" },
      { id: "t3", name: "Sora Takahashi", subtitle: "Posted a new Reel", badge: "1", online: true, orbColor: "#0ea5e9" },
      { id: "t4", name: "Cloudflare Builders", subtitle: "Edge WebSocket sync", badge: "0", online: false, orbColor: "#6366f1" },
    ],
    messages: [
      { id: "m1", threadId: "t1", sender: "Aarav Mehta", text: "Hey! The new Hard Aero capsule layout feels super clean.", time: "20:10", mine: false },
      { id: "m2", threadId: "t1", sender: "You", text: "Agreed—everything stays in one unified glass frame.", time: "20:11", mine: true },
      { id: "m3", threadId: "t2", sender: "Maya Lin", text: "Anyone hopping on the voice call in 5?", time: "20:12", mine: false },
      { id: "m4", threadId: "t3", sender: "Sora Takahashi", text: "Check out the liquid glass shader demo I dropped in Reels!", time: "20:14", mine: false },
    ],
    entries: [
      {
        id: "e1",
        tab: "Post",
        threadId: "t1",
        author: "Aarav Mehta",
        title: "TalkLoom v1 Live on Edge",
        body: "Zero clutter, pure glossy Aero panels and instant real-time rooms.",
        gradient: "linear-gradient(135deg, #38bdf8 0%, #10b981 100%)",
        likes: 42,
        time: "3m ago",
      },
      {
        id: "e2",
        tab: "Status",
        threadId: "t1",
        author: "Aarav Mehta",
        title: "24h Glossy Moment",
        body: "Building TalkLoom late night with Aqua gel UI vibes.",
        gradient: "linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%)",
        likes: 19,
        time: "12m ago",
      },
      {
        id: "e3",
        tab: "Reels",
        threadId: "t3",
        author: "Sora Takahashi",
        title: "60fps Aero Glass Transitions",
        body: "Short vertical loop showcasing tactile button refraction.",
        gradient: "linear-gradient(160deg, #06b6d4 0%, #34d399 55%, #0284c7 100%)",
        likes: 88,
        time: "25m ago",
      },
      {
        id: "e4",
        tab: "Videos",
        threadId: "t4",
        author: "Cloudflare Builders",
        title: "Porting Next.js to Workers + Durable Objects",
        body: "Full walkthrough on zero-egress R2 video streaming.",
        gradient: "linear-gradient(135deg, #0284c7 0%, #1e3a8a 100%)",
        likes: 64,
        time: "1h ago",
      },
    ],
  };
}

export const TalkLoomStore = {
  snapshot() {
    return g.__TALKLOOM_LIVE__!;
  },
  sendMessage(threadId: string, sender: string, text: string) {
    const msg: ChatBubble = {
      id: crypto.randomUUID(),
      threadId,
      sender,
      text,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      mine: true,
    };
    g.__TALKLOOM_LIVE__!.messages.push(msg);
    const thread = g.__TALKLOOM_LIVE__!.threads.find((t) => t.id === threadId);
    if (thread) thread.subtitle = text;
    return msg;
  },
  createEntry(tab: "Post" | "Status" | "Reels" | "Videos", threadId: string, author: string, body: string) {
    const entry: FeedEntry = {
      id: crypto.randomUUID(),
      tab,
      threadId,
      author,
      title: `${tab} Update`,
      body,
      gradient: "linear-gradient(135deg, #38bdf8 0%, #34d399 50%, #2563eb 100%)",
      likes: 1,
      time: "Just now",
    };
    g.__TALKLOOM_LIVE__!.entries.unshift(entry);
    return entry;
  },
  likeEntry(id: string) {
    const target = g.__TALKLOOM_LIVE__!.entries.find((e) => e.id === id);
    if (target) target.likes += 1;
    return target;
  },
};
