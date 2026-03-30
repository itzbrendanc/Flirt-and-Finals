"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const starterInterests = ["Music", "Gym", "Art", "Gaming", "Study dates", "Coffee"];

export default function SignUpPage() {
  const router = useRouter();
  const [selectedInterests, setSelectedInterests] = useState<string[]>(starterInterests.slice(0, 3));
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function toggleInterest(interest: string) {
    setSelectedInterests((current) =>
      current.includes(interest)
        ? current.filter((item) => item !== interest)
        : current.length < 12
          ? [...current, interest]
          : current
    );
  }

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.get("email"),
          password: formData.get("password"),
          firstName: formData.get("firstName"),
          lastName: formData.get("lastName"),
          college: formData.get("college"),
          age: Number(formData.get("age")),
          year: formData.get("year"),
          gender: formData.get("gender"),
          sexualPreference: formData.get("sexualPreference"),
          headline: formData.get("headline"),
          bio: formData.get("bio"),
          major: formData.get("major"),
          location: formData.get("location"),
          interests: selectedInterests
        })
      });
      const data = await response.json();
      if (response.ok) {
        router.push("/app/profile");
        router.refresh();
      } else {
        setError(data.error || "Could not create your account.");
      }
    });
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="glass-panel rounded-[2rem] border border-white/10 p-8 shadow-neon">
          <Logo />
          <h1 className="mt-8 font-display text-4xl text-white">Create your profile</h1>
          <p className="mt-3 text-sm leading-6 text-white/65">
            Email/password signup, demographics, and future verification all start here. We only enable swiping after ID review.
          </p>
          <div className="mt-8 space-y-3 text-sm text-white/70">
            <p>1. Create a secure account with your campus identity.</p>
            <p>2. Build a standout profile with photos, bio, and interests.</p>
            <p>3. Upload student or government ID for verified access.</p>
          </div>
        </div>

        <form action={handleSubmit} className="glass-panel rounded-[2rem] border border-white/10 p-8 shadow-neon">
          <div className="grid gap-4 md:grid-cols-2">
            <Input name="firstName" placeholder="First name" required />
            <Input name="lastName" placeholder="Last name" required />
            <Input name="email" type="email" placeholder="College email" required />
            <Input name="password" type="password" placeholder="Password" required />
            <Input name="college" placeholder="College" required />
            <Input name="age" type="number" placeholder="Age" min={18} required />
            <Input name="year" placeholder="Year" required />
            <Input name="major" placeholder="Major" />
            <Input name="gender" placeholder="Gender" required />
            <Input name="sexualPreference" placeholder="Sexual preference" required />
            <Input name="location" placeholder="Area / campus neighborhood" />
            <Input name="headline" placeholder="One-line intro" required />
          </div>
          <textarea
            name="bio"
            placeholder="Bio"
            required
            className="mt-4 min-h-32 w-full rounded-[1.5rem] border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/45 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
          />
          <div className="mt-6">
            <p className="text-sm font-medium text-white">Interests</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {starterInterests.map((interest) => (
                <button
                  key={interest}
                  type="button"
                  onClick={() => toggleInterest(interest)}
                  className={`rounded-full px-4 py-2 text-sm transition ${
                    selectedInterests.includes(interest)
                      ? "bg-gradient-to-r from-accent to-electric text-slate-950"
                      : "border border-white/10 bg-white/5 text-white/70"
                  }`}
                >
                  {interest}
                </button>
              ))}
            </div>
          </div>
          {error ? <p className="mt-4 text-sm text-rose-300">{error}</p> : null}
          <Button className="mt-6 w-full" disabled={isPending}>
            Join Flirt and Fianls
          </Button>
        </form>
      </div>
    </main>
  );
}
