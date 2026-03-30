"use client";

import { useEffect, useState, useTransition } from "react";
import { formatDistanceToNow } from "date-fns";
import { Heart, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { pusherClient } from "@/lib/pusher";
import { cn } from "@/lib/utils";

type Message = {
  id: string;
  senderId: string;
  content: string;
  reaction?: string | null;
  isRead: boolean;
  createdAt: string;
  sender: {
    firstName: string;
  };
};

export function ChatRoom({
  matchId,
  currentUserId,
  initialMessages
}: {
  matchId: string;
  currentUserId: string;
  initialMessages: Message[];
}) {
  const [messages, setMessages] = useState(initialMessages);
  const [draft, setDraft] = useState("");
  const [typingUser, setTypingUser] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const channel = pusherClient.subscribe(`private-match-${matchId}`);
    channel.bind("message:new", (message: Message) => {
      setMessages((current) => [...current, message]);
    });
    channel.bind("message:reaction", (message: Message) => {
      setMessages((current) =>
        current.map((entry) => (entry.id === message.id ? { ...entry, reaction: message.reaction } : entry))
      );
    });
    channel.bind("message:read", () => {
      setMessages((current) =>
        current.map((entry) =>
          entry.senderId === currentUserId ? { ...entry, isRead: true } : entry
        )
      );
    });
    channel.bind("message:typing", (payload: { userId: string; isTyping: boolean }) => {
      if (payload.userId === currentUserId) return;
      setTypingUser(payload.isTyping ? payload.userId : null);
    });

    fetch(`/api/messages/${matchId}/read`, { method: "POST" }).catch(() => undefined);

    return () => {
      channel.unbind_all();
      pusherClient.unsubscribe(`private-match-${matchId}`);
    };
  }, [currentUserId, matchId]);

  function sendMessage() {
    if (!draft.trim()) return;
    startTransition(async () => {
      const response = await fetch(`/api/messages/${matchId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: draft })
      });

      if (response.ok) {
        setDraft("");
      }
    });
  }

  async function reactToMessage(messageId: string) {
    await fetch(`/api/messages/${matchId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messageId, reaction: "❤️" })
    });
  }

  return (
    <div className="glass-panel flex h-[72vh] flex-col rounded-[2rem] border border-white/10">
      <div className="flex-1 space-y-4 overflow-y-auto p-5 scrollbar-thin">
        {messages.map((message) => {
          const own = message.senderId === currentUserId;
          return (
            <div key={message.id} className={cn("flex", own ? "justify-end" : "justify-start")}>
              <div
                className={cn(
                  "max-w-[80%] rounded-[1.5rem] px-4 py-3 text-sm shadow-lg",
                  own
                    ? "bg-gradient-to-r from-accent to-electric text-slate-950"
                    : "border border-white/10 bg-white/10 text-white"
                )}
              >
                <p>{message.content}</p>
                <div className="mt-2 flex items-center justify-between gap-3 text-[11px]">
                  <span className={own ? "text-slate-900/80" : "text-white/50"}>
                    {formatDistanceToNow(new Date(message.createdAt), { addSuffix: true })}
                  </span>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => reactToMessage(message.id)}>
                      {message.reaction || <Heart className="h-3.5 w-3.5" />}
                    </button>
                    {own ? <span>{message.isRead ? "Read" : "Sent"}</span> : null}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="border-t border-white/10 p-4">
        <div className="flex gap-3">
          <Input
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              fetch(`/api/messages/${matchId}/typing`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ isTyping: event.target.value.length > 0 })
              }).catch(() => undefined);
            }}
            placeholder="Send a message..."
          />
          <Button onClick={sendMessage} disabled={isPending}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
        <p className="mt-2 text-xs text-white/45">
          {typingUser ? "They’re typing..." : "Read receipts and heart reactions stay synced in real time."}
        </p>
      </div>
    </div>
  );
}
