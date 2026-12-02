// src/components/admin/about-form/ParagraphsField.tsx
"use client";
import { Plus, Trash2 } from "lucide-react";
import { inputClass } from "@/components/admin/hero-form/styles";

export default function ParagraphsField({
  value,
  onChange,
  error,
}: {
  value: string[];
  onChange: (v: string[]) => void;
  error?: string;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-slate-300">Story প্যারাগ্রাফ</label>
        <button
          type="button"
          onClick={() => onChange([...value, ""])}
          className="inline-flex items-center gap-1 text-xs text-violet-300 hover:text-violet-200"
        >
          <Plus size={14} /> Add
        </button>
      </div>
      {value.map((p, i) => (
        <div key={i} className="flex gap-2">
          <textarea
            rows={5}
            className={inputClass}
            value={p}
            onChange={(e) => onChange(value.map((x, idx) => (idx === i ? e.target.value : x)))}
          />
          <button
            type="button"
            onClick={() => onChange(value.filter((_, idx) => idx !== i))}
            className="h-fit rounded-lg p-2 text-red-400 hover:bg-red-500/10"
            aria-label="Remove paragraph"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ))}
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
};