"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";

async function uploadVerificationFile(file: File) {
  const signatureResponse = await fetch("/api/uploads/signature?kind=verification");
  const signatureData = await signatureResponse.json();

  if (!signatureResponse.ok) {
    throw new Error(signatureData.error || "Could not prepare upload.");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", signatureData.apiKey);
  formData.append("timestamp", String(signatureData.timestamp));
  formData.append("signature", signatureData.signature);
  formData.append("folder", signatureData.folder);

  const uploadResponse = await fetch(
    `https://api.cloudinary.com/v1_1/${signatureData.cloudName}/image/upload`,
    {
      method: "POST",
      body: formData
    }
  );

  const uploadData = await uploadResponse.json();

  if (!uploadResponse.ok) {
    throw new Error(uploadData.error?.message || "Upload failed.");
  }

  return uploadData.secure_url as string;
}

export function VerificationUploader({
  status
}: {
  status: string;
}) {
  const router = useRouter();
  const [documentType, setDocumentType] = useState("student_id");
  const [frontFile, setFrontFile] = useState<File | null>(null);
  const [backFile, setBackFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit() {
    if (!frontFile) {
      setError("Upload the front of your ID first.");
      return;
    }

    setError(null);
    setMessage(null);

    startTransition(async () => {
      try {
        const [documentFront, documentBack] = await Promise.all([
          uploadVerificationFile(frontFile),
          backFile ? uploadVerificationFile(backFile) : Promise.resolve(undefined)
        ]);

        const response = await fetch("/api/verification/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            documentType,
            documentFront,
            documentBack
          })
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || "Could not submit verification.");
        }

        setMessage("Verification submitted. Admin review is now pending.");
        router.refresh();
      } catch (submitError) {
        setError(submitError instanceof Error ? submitError.message : "Verification failed.");
      }
    });
  }

  return (
    <div className="mt-5 rounded-[1.5rem] border border-dashed border-accent/35 bg-accent/10 p-6">
      <div className="flex items-center gap-3">
        <ShieldCheck className="h-5 w-5 text-accent" />
        <p className="text-sm text-white/80">Current status: {status}</p>
      </div>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <label className="rounded-[1.25rem] border border-white/10 bg-white/5 p-4">
          <span className="text-sm text-white/70">Document type</span>
          <select
            value={documentType}
            onChange={(event) => setDocumentType(event.target.value)}
            className="mt-3 w-full rounded-xl border border-white/10 bg-slate-950/50 px-3 py-2 text-sm text-white"
          >
            <option value="student_id">Student ID</option>
            <option value="government_id">Government ID</option>
          </select>
        </label>
        <label className="flex cursor-pointer items-center gap-3 rounded-[1.25rem] border border-white/10 bg-white/5 p-4">
          <Upload className="h-5 w-5 text-accent" />
          <div>
            <p className="text-sm text-white/80">Front of ID</p>
            <p className="text-xs text-white/45">{frontFile?.name || "Choose file"}</p>
          </div>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => setFrontFile(event.target.files?.[0] || null)}
          />
        </label>
        <label className="flex cursor-pointer items-center gap-3 rounded-[1.25rem] border border-white/10 bg-white/5 p-4 md:col-span-2">
          <Upload className="h-5 w-5 text-electric" />
          <div>
            <p className="text-sm text-white/80">Back of ID (optional)</p>
            <p className="text-xs text-white/45">{backFile?.name || "Choose file"}</p>
          </div>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => setBackFile(event.target.files?.[0] || null)}
          />
        </label>
      </div>
      {error ? <p className="mt-4 text-sm text-rose-300">{error}</p> : null}
      {message ? <p className="mt-4 text-sm text-success">{message}</p> : null}
      <div className="mt-5">
        <Button onClick={handleSubmit} disabled={isPending}>
          Submit verification
        </Button>
      </div>
    </div>
  );
}
