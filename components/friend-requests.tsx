"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

type FriendRequest = {
  id: string;
  requester: {
    firstName: string;
    college: string;
  };
};

export function FriendRequests({ requests }: { requests: FriendRequest[] }) {
  const router = useRouter();

  async function handleAccept(connectionId: string) {
    await fetch("/api/friends", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ connectionId, action: "accept" })
    });
    router.refresh();
  }

  return (
    <div className="mt-4 space-y-4">
      {requests.map((request) => (
        <div key={request.id} className="rounded-[1.5rem] border border-white/10 bg-white/5 p-4">
          <p className="text-white">{request.requester.firstName}</p>
          <p className="mt-1 text-sm text-white/55">
            Wants to connect from {request.requester.college}
          </p>
          <div className="mt-4">
            <Button onClick={() => handleAccept(request.id)}>Accept</Button>
          </div>
        </div>
      ))}
    </div>
  );
}
