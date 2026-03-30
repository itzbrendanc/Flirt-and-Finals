"use client";

import { useState, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Heart } from "lucide-react";
import { ProfileCard } from "@/components/profile-card";
import { Button } from "@/components/ui/button";

type Profile = Parameters<typeof ProfileCard>[0]["profile"];

export function SwipeDeck({ initialProfiles }: { initialProfiles: Profile[] }) {
  const [profiles, setProfiles] = useState(initialProfiles);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const active = profiles[0];

  function handleSwipe(decision: "INTERESTED" | "PASS") {
    if (!active) return;

    startTransition(async () => {
      const response = await fetch("/api/swipes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          targetUserId: active.id,
          decision
        })
      });

      const data = await response.json();
      if (response.ok) {
        setProfiles((current) => current.slice(1));
        setFeedback(data.matched ? "It’s a match. Head to chat." : null);
      } else {
        setFeedback(data.error || "Could not send swipe.");
      }
    });
  }

  return (
    <div className="space-y-4">
      {feedback ? (
        <div className="rounded-2xl border border-accent/30 bg-accent/15 px-4 py-3 text-sm text-white">
          {feedback}
        </div>
      ) : null}
      <div className="relative min-h-[680px]">
        <AnimatePresence mode="popLayout">
          {active ? (
            <motion.div
              key={active.id}
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -30, rotate: -6 }}
              transition={{ duration: 0.25 }}
            >
              <ProfileCard profile={active} />
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-panel flex min-h-[620px] items-center justify-center rounded-[2rem] border border-white/10 p-8 text-center"
            >
              <div>
                <p className="font-display text-3xl text-white">You’re all caught up</p>
                <p className="mt-3 text-sm text-white/65">
                  Check back later for more verified students from your campus orbit.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="flex justify-center gap-4">
        <Button variant="secondary" onClick={() => handleSwipe("PASS")} disabled={!active || isPending}>
          <X className="mr-2 h-4 w-4" />
          Not interested
        </Button>
        <Button onClick={() => handleSwipe("INTERESTED")} disabled={!active || isPending}>
          <Heart className="mr-2 h-4 w-4" />
          Interested
        </Button>
      </div>
    </div>
  );
}
