"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function AdminVerificationActions({ verificationId }: { verificationId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState<"approve" | "reject" | null>(null);

  async function update(status: "APPROVED" | "REJECTED") {
    setLoading(status === "APPROVED" ? "approve" : "reject");
    await fetch(`/api/admin/verifications/${verificationId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });
    setLoading(null);
    router.refresh();
  }

  return (
    <div className="mt-4 flex gap-3">
      <Button onClick={() => update("APPROVED")} disabled={loading !== null}>
        {loading === "approve" ? "Approving..." : "Approve"}
      </Button>
      <Button variant="secondary" onClick={() => update("REJECTED")} disabled={loading !== null}>
        {loading === "reject" ? "Rejecting..." : "Reject"}
      </Button>
    </div>
  );
}
