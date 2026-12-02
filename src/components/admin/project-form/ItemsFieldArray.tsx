// src/components/admin/project-form/ItemsFieldArray.tsx
"use client";
import { useFieldArray, useFormContext } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import type { ProjectInput } from "@/lib/project-schema";
import { inputClass } from "./styles";

type Name = "description.features" | "description.technologies";

const ItemsFieldArray = ({ name, label }: { name: Name; label: string }) => {
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext<ProjectInput>();

  const { fields, append, remove } = useFieldArray({ control, name: name as "description.features" });

  const key = name === "description.features" ? "features" : "technologies";
  const listError = errors.description?.[key] as
    | { message?: string; root?: { message?: string } }
    | undefined;
  const rowErrors = errors.description?.[key];

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-slate-300">{label}</label>
        <button
          type="button"
          onClick={() => append({ name: "", description: "" })}
          className="inline-flex items-center gap-1 text-xs text-violet-300 hover:text-violet-200"
        >
          <Plus size={14} /> Add
        </button>
      </div>

      {fields.map((f, i) => {
        const row = Array.isArray(rowErrors) ? rowErrors[i] : undefined;
        return (
          <div key={f.id} className="space-y-1">
            <div className="grid gap-2 sm:grid-cols-[1fr_2fr_auto]">
              <input
                className={inputClass}
                placeholder="Name"
                aria-invalid={!!row?.name}
                {...register(`${name}.${i}.name` as `description.features.${number}.name`)}
              />
              <input
                className={inputClass}
                placeholder="Description"
                aria-invalid={!!row?.description}
                {...register(`${name}.${i}.description` as `description.features.${number}.description`)}
              />
              <button
                type="button"
                onClick={() => remove(i)}
                className="rounded-lg p-2 text-red-400 hover:bg-red-500/10"
                aria-label="Remove"
              >
                <Trash2 size={16} />
              </button>
            </div>
            {(row?.name || row?.description) && (
              <p className="text-xs text-red-400">{row?.name?.message ?? row?.description?.message}</p>
            )}
          </div>
        );
      })}

      {(listError?.root?.message ?? listError?.message) && (
        <p className="text-xs text-red-400">{listError?.root?.message ?? listError?.message}</p>
      )}
    </div>
  );
};

export default ItemsFieldArray;
