// src/components/contact/CopyButton.tsx
"use client";
import { useState } from "react";
import { Check, Copy } from "lucide-react";

export default function CopyButton({ value, label }: { value: string; label: string }) {
  const [done, setDone] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setDone(true);
      setTimeout(() => setDone(false), 1500);
    } catch {
      /* ব্রাউজার অনুমতি না দিলে কিছু করার নেই */
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copy ${label}`}
      title={done ? "Copied!" : `Copy ${label}`}
      className="rounded-md p-1.5 text-violet-400 transition hover:bg-white/10 hover:text-violet-300"
    >
      {done ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
    </button>
  );
}
