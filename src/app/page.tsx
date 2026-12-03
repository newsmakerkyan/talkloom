import TalkLoomApp from "@/components/TalkLoomApp";
import { TalkLoomStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const { threads, messages, entries } = TalkLoomStore.snapshot();
  return (
    <TalkLoomApp
      initialThreads={threads}
      initialMessages={messages}
      initialEntries={entries}
    />
  );
}
