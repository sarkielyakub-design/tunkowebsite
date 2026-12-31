"use client";

import { useEffect, useState } from "react";
import { ExternalLink, ImageOff } from "lucide-react";
import adminApi from "@/lib/admin-api";

interface Props {
  title: string;
  kycId: number;
  type: "front" | "back" | "selfie";
  available?: boolean;
}

export default function DocumentPreview({
  title,
  kycId,
  type,
  available = true,
}: Props) {
  const [image, setImage] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!available) return;
    let active = true;
    let objectUrl: string | null = null;
    adminApi
      .get(`/admin/kycs/${kycId}/documents/${type}`, {
        responseType: "blob",
        headers: { Accept: "image/*" },
      })
      .then(({ data }) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(data as Blob);
        setImage(objectUrl);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [available, kycId, type]);

  return (
    <div className="rounded-xl border bg-white overflow-hidden">
      <div className="border-b px-4 py-3">
        <h3 className="font-medium">{title}</h3>
      </div>

      {!available ? (
        <div className="flex h-64 flex-col items-center justify-center gap-3 text-gray-400">
          <ImageOff size={48} />
          <p className="text-sm">No document uploaded</p>
        </div>
      ) : image ? (
        <>
          <div className="aspect-[4/3] bg-gray-100">
            <img
              src={image}
              alt={title}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="p-3">
            <a
              href={image}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium hover:bg-gray-50"
            >
              <ExternalLink size={16} />
              View Full Image
            </a>
          </div>
        </>
      ) : (
        <div className="flex h-64 flex-col items-center justify-center gap-3 text-gray-400">
          <ImageOff size={48} />
          <p className="text-sm">
            {failed ? "Unable to load document" : "Loading secure document…"}
          </p>
        </div>
      )}
    </div>
  );
}
