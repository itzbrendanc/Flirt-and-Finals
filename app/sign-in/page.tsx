"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function SignInPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.get("email"),
          password: formData.get("password")
        })
      });

      const data = await response.json();
      if (response.ok) {
        router.push("/app/discover");
        router.refresh();
      } else {
        setError(data.error || "Could not sign in.");
      }
    });
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="glass-panel w-full max-w-lg rounded-[2rem] border border-white/10 p-8 shadow-neon">
        <Logo />
        <h1 className="mt-8 font-display text-4xl text-white">Welcome back</h1>
        <p className="mt-2 text-sm text-white/60">Sign in to keep building verified campus chemistry.</p>
        <form action={handleSubmit} className="mt-8 space-y-4">
          <Input name="email" type="email" placeholder="Email address" required />
          <Input name="password" type="password" placeholder="Password" required />
          {error ? <p className="text-sm text-rose-300">{error}</p> : null}
          <Button className="w-full" disabled={isPending}>
            Sign in
          </Button>
        </form>
        <p className="mt-6 text-sm text-white/60">
          New here?{" "}
          <Link href="/sign-up" className="text-accent">
            Create an account
          </Link>
        </p>
      </div>
    </main>
  );
}
