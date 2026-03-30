"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function CreateGroupForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const response = await fetch("/api/groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          description: formData.get("description"),
          visibility: formData.get("visibility"),
          tags: String(formData.get("tags") || "")
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean)
        })
      });

      if (response.ok) {
        router.refresh();
      } else {
        const data = await response.json();
        setError(data.error || "Could not create group.");
      }
    });
  }

  return (
    <form className="mt-5 space-y-4" action={handleSubmit}>
      <Input name="name" placeholder="Group name" />
      <textarea
        name="description"
        className="min-h-28 w-full rounded-[1.5rem] border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/45"
        placeholder="What is this group for?"
      />
      <Input name="tags" placeholder="Tags, comma separated" />
      <select
        name="visibility"
        className="w-full rounded-[1.5rem] border border-white/10 bg-white/5 px-4 py-3 text-sm text-white"
        defaultValue="CAMPUS"
      >
        <option value="PRIVATE">Private</option>
        <option value="CAMPUS">Campus-wide</option>
        <option value="INTEREST">Interest-based</option>
      </select>
      {error ? <p className="text-sm text-rose-300">{error}</p> : null}
      <Button className="w-full" disabled={isPending}>
        Create group
      </Button>
    </form>
  );
}
