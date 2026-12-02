// src/components/admin/about-form/SkillGroupsField.tsx
"use client";
import { Controller, useFieldArray, useFormContext } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import { SKILL_COLORS, type AboutData } from "@/lib/about-schema";
import { inputClass } from "@/components/admin/hero-form/styles";
import StringListField from "@/components/admin/hero-form/StringListField";

export default function SkillGroupsField() {
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext<AboutData>();
  const { fields, append, remove } = useFieldArray({ control, name: "skillGroups" });

  return (
    <div className="space-y-4">
      {fields.map((f, i) => (
        <div key={f.id} className="space-y-3 rounded-xl border border-white/10 bg-white/3 p-4">
          <div className="grid gap-2 sm:grid-cols-[2fr_1fr_auto]">
            <div>
              <input
                className={inputClass}
                placeholder="গ্রুপের নাম (যেমন Frontend)"
                aria-invalid={!!errors.skillGroups?.[i]?.name}
                {...register(`skillGroups.${i}.name`)}
              />
              {errors.skillGroups?.[i]?.name && (
                <p className="mt-1 text-xs text-red-400">{errors.skillGroups[i]?.name?.message}</p>
              )}
            </div>
            <select className={inputClass} {...register(`skillGroups.${i}.color`)}>
              {SKILL_COLORS.map((c) => (
                <option key={c} value={c} className="bg-[#0b0618]">
                  {c}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => remove(i)}
              className="rounded-lg p-2 text-red-400 hover:bg-red-500/10"
              aria-label="Remove group"
            >
              <Trash2 size={16} />
            </button>
          </div>

          <Controller
            control={control}
            name={`skillGroups.${i}.items`}
            render={({ field }) => (
              <StringListField label="Skills" value={field.value} onChange={field.onChange} placeholder="React" />
            )}
          />
        </div>
      ))}

      <button
        type="button"
        onClick={() => append({ name: "", color: "blue", items: [] })}
        className="inline-flex items-center gap-1 text-sm text-violet-300 hover:text-violet-200"
      >
        <Plus size={14} /> Add Skill Group
      </button>
    </div>
  );
};
