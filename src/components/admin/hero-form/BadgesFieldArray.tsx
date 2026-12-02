// src/components/admin/hero-form/BadgesFieldArray.tsx
"use client";
import { useFieldArray, useFormContext } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import { COLORS, ICONS, type HeroData } from "@/lib/hero-schema";
import { inputClass } from "./styles";

export default function BadgesFieldArray() {
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext<HeroData>();
  const { fields, append, remove } = useFieldArray({ control, name: "badges" });

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">
          X/Y হলো ছবির বক্সের ভেতরে % পজিশন। Depth যত বেশি, তত সামনে ভাসবে।
        </p>
        <button
          type="button"
          onClick={() =>
            append({ label: "", icon: "Code", color: "cyan", x: 50, y: 50, depth: 50 })
          }
          className="inline-flex shrink-0 items-center gap-1 text-xs text-violet-300 hover:text-violet-200"
        >
          <Plus size={14} /> Add Badge
        </button>
      </div>

      {fields.map((f, i) => {
        const e = errors.badges?.[i];
        return (
          <div key={f.id} className="space-y-2 rounded-xl border border-white/10 bg-white/3 p-3">
            <div className="grid gap-2 sm:grid-cols-[2fr_1fr_1fr_auto]">
              <input
                className={inputClass}
                placeholder="Label"
                aria-invalid={!!e?.label}
                {...register(`badges.${i}.label`)}
              />
              <select className={inputClass} {...register(`badges.${i}.icon`)}>
                {ICONS.map((n) => (
                  <option key={n} value={n} className="bg-[#0b0618]">{n}</option>
                ))}
              </select>
              <select className={inputClass} {...register(`badges.${i}.color`)}>
                {COLORS.map((n) => (
                  <option key={n} value={n} className="bg-[#0b0618]">{n}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => remove(i)}
                className="rounded-lg p-2 text-red-400 hover:bg-red-500/10"
                aria-label="Remove badge"
              >
                <Trash2 size={16} />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {(["x", "y", "depth"] as const).map((k) => (
                <label key={k} className="space-y-1 text-xs text-slate-400">
                  {k.toUpperCase()}
                  <input
                    type="number"
                    className={inputClass}
                    aria-invalid={!!e?.[k]}
                    {...register(`badges.${i}.${k}`, { valueAsNumber: true })}
                  />
                </label>
              ))}
            </div>

            {(e?.label || e?.x || e?.y || e?.depth) && (
              <p className="text-xs text-red-400">
                {e?.label?.message ?? e?.x?.message ?? e?.y?.message ?? e?.depth?.message}
              </p>
            )}
          </div>
        );
      })}

      {errors.badges?.message && <p className="text-xs text-red-400">{errors.badges.message}</p>}
    </div>
  );
}
