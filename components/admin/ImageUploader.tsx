"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Image as ImageIcon, LoaderCircle, Upload, X } from "lucide-react";
import { uploadMedia } from "@/lib/admin-content";
import { useToast } from "./ToastProvider";

export function ImageUploader({
  value,
  onChange,
  label = "Image",
  help = "JPEG, PNG, WebP, AVIF or GIF · up to 8 MB",
}: {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  help?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [localError, setLocalError] = useState("");
  const { toast } = useToast();

  async function onPick(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setLocalError("");
    setUploading(true);
    try {
      const media = await uploadMedia(file);
      onChange(media.publicUrl);
      toast("Image uploaded to Supabase Storage.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Upload failed.";
      setLocalError(message);
      toast(message, "error");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <span className="admin-label">{label}</span>
      {value ? (
        <div className="group relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-white/10 bg-[#07090c]">
          <Image src={value} alt="Selected image preview" fill sizes="480px" className="object-cover" unoptimized />
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-black/65 text-paper backdrop-blur transition hover:border-danger/50 hover:bg-danger hover:text-ink"
            aria-label="Remove image"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex aspect-[16/10] w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-white/12 bg-[#07090c] text-dim transition hover:border-ember/45 hover:bg-ember/[0.025] hover:text-paper disabled:cursor-wait"
        >
          {uploading ? (
            <>
              <LoaderCircle className="h-5 w-5 animate-spin text-ember" />
              <span className="font-mono text-[0.55rem] uppercase tracking-[0.16em]">Uploading</span>
            </>
          ) : (
            <>
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03]">
                <Upload className="h-4 w-4" />
              </span>
              <span className="text-[0.74rem] text-paper/75">Choose an image</span>
              <span className="font-mono text-[0.52rem] uppercase tracking-[0.12em]">{help}</span>
            </>
          )}
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
        className="hidden"
        onChange={onPick}
      />
      <div className="mt-2 flex items-center gap-2">
        <ImageIcon className="h-3.5 w-3.5 shrink-0 text-dim" />
        <input
          type="url"
          className="admin-input !py-1.5 !text-[0.72rem]"
          placeholder="Or paste an https:// image URL"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={uploading}
        />
      </div>
      {localError && <p className="mt-2 text-[0.7rem] leading-relaxed text-danger">{localError}</p>}
    </div>
  );
}
