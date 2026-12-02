// src/components/admin/hero-form/ResumeUpload.tsx
"use client";
import { useRef, useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { ExternalLink, FileText, Loader2, Trash2, UploadCloud } from "lucide-react";
import { removeResumeAction, uploadResumeAction } from "@/app/admin/(panel)/home/actions";
import type { HeroData } from "@/lib/hero-schema";
import Link from "next/link";

const MAX = 4 * 1024 * 1024;

export default function ResumeUpload() {
  const { control, setValue } = useFormContext<HeroData>();
  const path = useWatch({ control, name: "resumePath" });
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const handleFile = async (file?: File) => {
    if (!file) return;
    if (file.type !== "application/pdf") return setMsg({ type: "error", text: "শুধু PDF ফাইল দিন" });
    if (file.size > MAX) return setMsg({ type: "error", text: "PDF সর্বোচ্চ ৪ MB হতে পারবে" });

    setBusy(true);
    setMsg(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await uploadResumeAction(fd);
      if ("error" in res) setMsg({ type: "error", text: res.error });
      else {
        setValue("resumePath", res.path); // পরের Save-এ পুরনো মান যেন ফিরে না আসে
        setMsg({ type: "ok", text: "CV আপলোড হয়েছে, সাইটে আপডেট হয়ে গেছে।" });
      }
    } catch {
      setMsg({ type: "error", text: "আপলোড ব্যর্থ হয়েছে, আবার চেষ্টা করুন" });
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const remove = async () => {
    if (!confirm("CV মুছে ফেলবেন?")) return;
    setBusy(true);
    setMsg(null);
    try {
      const res = await removeResumeAction();
      if ("error" in res) setMsg({ type: "error", text: res.error });
      else {
        setValue("resumePath", "");
        setMsg({ type: "ok", text: "CV মুছে ফেলা হয়েছে।" });
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      {path && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
          <span className="flex items-center gap-2 text-sm text-slate-200">
            <FileText size={18} className="text-violet-300" /> বর্তমান CV আপলোড করা আছে
          </span>
          <div className="flex gap-2">
            <Link
              href="/resume"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-sm hover:bg-white/10"
            >
              <ExternalLink size={14} /> দেখুন
            </Link>
            <button
              type="button"
              onClick={remove}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 px-3 py-1.5 text-sm text-red-400 hover:bg-red-500/10 disabled:opacity-50"
            >
              <Trash2 size={14} /> মুছুন
            </button>
          </div>
        </div>
      )}

      <div
        role="button"
        tabIndex={0}
        onClick={() => !busy && inputRef.current?.click()}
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
        className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed p-8 text-center transition ${
          dragging ? "border-violet-400 bg-violet-500/10" : "border-white/15 bg-white/5 hover:border-violet-400/60"
        }`}
      >
        {busy ? (
          <p className="flex items-center gap-2 text-sm text-slate-300">
            <Loader2 size={18} className="animate-spin" /> আপলোড হচ্ছে...
          </p>
        ) : (
          <>
            <UploadCloud size={30} className="text-violet-300" />
            <p className="text-sm text-slate-300">
              {path ? "নতুন CV দিয়ে বদলাতে" : "CV"} PDF এখানে <span className="text-violet-300">ড্রপ করুন</span> বা ক্লিক করুন
            </p>
            <p className="text-xs text-slate-500">শুধু PDF · সর্বোচ্চ ৪ MB</p>
          </>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        hidden
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      {msg && (
        <p className={`text-sm ${msg.type === "ok" ? "text-emerald-300" : "text-red-400"}`}>{msg.text}</p>
      )}
    </div>
  );
};
