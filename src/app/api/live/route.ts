import { NextResponse } from "next/server";
import { TalkLoomStore } from "@/lib/store";

export async function GET() {
  return NextResponse.json(TalkLoomStore.snapshot());
}

export async function POST(req: Request) {
  const payload = await req.json();

  if (payload.type === "chat") {
    const message = TalkLoomStore.sendMessage(
      payload.threadId || "t1",
      payload.sender || "You",
      String(payload.text || "").trim()
    );
    return NextResponse.json({ message });
  }

  if (payload.type === "entry") {
    const entry = TalkLoomStore.createEntry(
      payload.tab || "Post",
      payload.threadId || "t1",
      payload.author || "You",
      String(payload.body || "").trim()
    );
    return NextResponse.json({ entry });
  }

  if (payload.type === "like") {
    const entry = TalkLoomStore.likeEntry(payload.id);
    return NextResponse.json({ entry });
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}
