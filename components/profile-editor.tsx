"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type UserProfile = {
  headline: string;
  bio: string;
  interests: string[];
  location: string | null;
  major: string | null;
  photos: { url: string; publicId: string; isPrimary: boolean }[];
};

async function uploadFile(file: File, kind: "profile" | "verification") {
  const signatureResponse = await fetch(`/api/uploads/signature?kind=${kind}`);
  const signatureData = await signatureResponse.json();

  if (!signatureResponse.ok) {
    throw new Error(signatureData.error || "Unable to prepare upload.");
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

  return {
    url: uploadData.secure_url as string,
    publicId: uploadData.public_id as string
  };
}

export function ProfileEditor({ user }: { user: UserProfile }) {
  const router = useRouter();
  const [headline, setHeadline] = useState(user.headline);
  const [bio, setBio] = useState(user.bio);
  const [major, setMajor] = useState(user.major || "");
  const [location, setLocation] = useState(user.location || "");
  const [interests, setInterests] = useState(user.interests.join(", "));
  const [photos, setPhotos] = useState(user.photos);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const interestList = useMemo(
    () =>
      interests
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    [interests]
  );

  async function handlePhotoUpload(fileList: FileList | null) {
    if (!fileList?.length) return;
    setError(null);

    try {
      const uploads = await Promise.all(
        Array.from(fileList).slice(0, 6 - photos.length).map((file) => uploadFile(file, "profile"))
      );

      setPhotos((current) => [
        ...current,
        ...uploads.map((upload, index) => ({
          ...upload,
          isPrimary: current.length === 0 && index === 0
        }))
      ]);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Photo upload failed.");
    }
  }

  function handleSave() {
    setError(null);
    startTransition(async () => {
      const response = await fetch("/api/profiles/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          headline,
          bio,
          major,
          location,
          interests: interestList,
          photos
        })
      });

      if (response.ok) {
        router.refresh();
      } else {
        const data = await response.json();
        setError(data.error || "Could not save profile.");
      }
    });
  }

  return (
    <div className="space-y-4">
      <Input value={headline} onChange={(event) => setHeadline(event.target.value)} placeholder="Headline" />
      <textarea
        value={bio}
        onChange={(event) => setBio(event.target.value)}
        className="min-h-28 w-full rounded-[1.5rem] border border-white/10 bg-white/5 px-4 py-3 text-sm text-white"
      />
      <div className="grid gap-4 md:grid-cols-2">
        <Input value={major} onChange={(event) => setMajor(event.target.value)} placeholder="Major" />
        <Input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Location" />
      </div>
      <Input
        value={interests}
        onChange={(event) => setInterests(event.target.value)}
        placeholder="Interests, comma separated"
      />

      <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-4">
        <div className="flex items-center justify-between">
          <p className="text-sm text-white">Profile photos</p>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-4 py-2 text-sm text-accent">
            <Upload className="h-4 w-4" />
            Upload
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(event) => {
                void handlePhotoUpload(event.target.files);
              }}
            />
          </label>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {photos.map((photo) => (
            <div key={photo.publicId} className="overflow-hidden rounded-[1.25rem] border border-white/10">
              <img src={photo.url} alt="Profile upload" className="h-32 w-full object-cover" />
            </div>
          ))}
        </div>
      </div>

      {error ? <p className="text-sm text-rose-300">{error}</p> : null}
      <Button onClick={handleSave} disabled={isPending}>
        Save changes
      </Button>
    </div>
  );
}
