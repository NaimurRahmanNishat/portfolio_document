// src/components/admin/about-form/EducationField.tsx
"use client";
import { useFieldArray, useFormContext } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import type { AboutData } from "@/lib/about-schema";
import { Field, inputClass } from "@/components/admin/hero-form/styles";

export default function EducationField() {
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext<AboutData>();
  const { fields, append, remove } = useFieldArray({ control, name: "education" });

  return (
    <div className="space-y-4">
      {fields.map((f, i) => {
        const e = errors.education?.[i];
        return (
          <div key={f.id} className="space-y-3 rounded-xl border border-white/10 bg-white/3 p-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => remove(i)}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-red-400 hover:bg-red-500/10"
              >
                <Trash2 size={14} /> Remove
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="ডিগ্রি" error={e?.degree?.message}>
                <input className={inputClass} {...register(`education.${i}.degree`)} />
              </Field>
              <Field label="প্রতিষ্ঠান" error={e?.institution?.message}>
                <input className={inputClass} {...register(`education.${i}.institution`)} />
              </Field>
              <Field label="সময় (যেমন 2021 - Present)">
                <input className={inputClass} {...register(`education.${i}.period`)} />
              </Field>
              <Field label="রেজাল্ট (যেমন CGPA: 3.45/4.00)">
                <input className={inputClass} {...register(`education.${i}.grade`)} />
              </Field>
            </div>
            <Field label="বিবরণ">
              <input className={inputClass} {...register(`education.${i}.description`)} />
            </Field>
          </div>
        );
      })}

      <button
        type="button"
        onClick={() => append({ degree: "", institution: "", period: "", description: "", grade: "" })}
        className="inline-flex items-center gap-1 text-sm text-violet-300 hover:text-violet-200"
      >
        <Plus size={14} /> Add Education
      </button>
    </div>
  );
};