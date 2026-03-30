"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function PremiumCheckoutButton() {
  const [loading, setLoading] = useState(false);

  return (
    <Button
      onClick={async () => {
        setLoading(true);
        const response = await fetch("/api/stripe/checkout", { method: "POST" });
        const data = await response.json();
        if (data.url) {
          window.location.href = data.url;
          return;
        }
        setLoading(false);
      }}
      disabled={loading}
    >
      Start premium
    </Button>
  );
}
