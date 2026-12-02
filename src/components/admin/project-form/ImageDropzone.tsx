// src/components/admin/project-form/ImageDropzone.tsx
"use client";
import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { uploadProjectImageAction } from "@/app/admin/(panel)/projects/actions";
import Image from "next/image";

const ACCEPT = ["image/png", "image/jpeg", "image/webp"];
const MAX = 4 * 1024 * 1024;

type Props = {
  value: string;
  onChange: (url: string) => void;
  error?: string;
  label?: string;
  upload?: (fd: FormData) => Promise<{ url: string } | { error: string }>;
};


const ImageDropzone = ({ value, onChange, error, label, upload }: Props) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleFile = async (file?: File) => {
    if (!file) return;
    if (!ACCEPT.includes(file.type)) return setLocalError("Only PNG, JPG & WEBP files are allowed");
    if (file.size > MAX) return setLocalError("File size must be less than 4MB");

    setLocalError(null);
    setPreview(URL.createObjectURL(file));
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await (upload ?? uploadProjectImageAction)(fd);
      if ("error" in res) {
        setLocalError(res.error);
        setPreview(null);
      } else {
        onChange(res.url);
      }
    } catch {
      setLocalError("Upload failed, please try again");
      setPreview(null);
    } finally {
      setUploading(false);
    }
  };

  const clear = () => {
    setPreview(null);
    setLocalError(null);
    onChange("");
    if (inputRef.current) inputRef.current.value = "";
  };

  const shown = preview ?? (value || null);
  const message = localError ?? error;

  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-slate-300">{label}</label>

      <div
        role="button"
        tabIndex={0}
        onClick={() => !uploading && inputRef.current?.click()}
        onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
        className={`relative flex min-h-48 cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 border-dashed transition ${
          dragging
            ? "border-violet-400 bg-violet-500/10"
            : message
              ? "border-red-500/60 bg-red-500/5"
              : "border-white/15 bg-white/5 hover:border-violet-400/60"
        }`}
      >
        {shown ? (
          <>
            <Image src={shown} alt="Preview" width={64} height={64} className="max-h-64 w-full object-contain" />
            {!uploading && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  clear();
                }}
                className="absolute right-2 top-2 rounded-full bg-black/70 p-1.5 text-white hover:bg-red-600"
                aria-label="Remove image"
              >
                <X size={16} />
              </button>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center gap-2 p-6 text-center text-slate-400">
            <ImagePlus size={32} className="text-violet-300" />
            <p className="text-sm">
              Image <span className="text-violet-300">Drop here</span> Or click to select
            </p>
            <p className="text-xs">PNG, JPG, WEBP 4 MB max</p>
          </div>
        )}

        {uploading && (
          <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/60 text-sm text-white">
            <Loader2 className="animate-spin" size={18} /> Uploadin...
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT.join(",")}
        hidden
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      {message && <p className="text-xs text-red-400">{message}</p>}
    </div>
  );
};

export default ImageDropzone;
