// src/components/admin/hero-form/StringListField.tsx
"use client";
import { Plus, Trash2 } from "lucide-react";
import { inputClass } from "./styles";

export default function StringListField({
  label,
  value,
  onChange,
  error,
  placeholder,
}: {
  label: string;
  value: string[];
  onChange: (v: string[]) => void;
  error?: string;
  placeholder?: string;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-slate-300">{label}</label>
        <button
          type="button"
          onClick={() => onChange([...value, ""])}
          className="inline-flex items-center gap-1 text-xs text-violet-300 hover:text-violet-200"
        >
          <Plus size={14} /> Add
        </button>
      </div>

      {value.map((v, i) => (
        <div key={i} className="flex gap-2">
          <input
            className={inputClass}
            value={v}
            placeholder={placeholder}
            onChange={(e) => onChange(value.map((x, idx) => (idx === i ? e.target.value : x)))}
          />
          <button
            type="button"
            onClick={() => onChange(value.filter((_, idx) => idx !== i))}
            className="rounded-lg p-2 text-red-400 hover:bg-red-500/10"
            aria-label="Remove"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ))}
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}
