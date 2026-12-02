// src/components/admin/project-form/BasicInfoSection.tsx
"use client";
import { useFormContext } from "react-hook-form";
import { CATEGORIES, type ProjectInput } from "@/lib/project-schema";
import FormField from "./FormField";
import { inputClass } from "./styles";

const BasicInfoSection = () => {
  const {
    register,
    formState: { errors },
  } = useFormContext<ProjectInput>();

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <FormField label="Title" error={errors.title?.message}>
        <input className={inputClass} aria-invalid={!!errors.title} {...register("title")} />
      </FormField>

      <FormField label="Category" error={errors.category?.message}>
        <select className={inputClass} {...register("category")}>
          {CATEGORIES.map((c) => (
            <option key={c} value={c} className="bg-[#0b0618]">
              {c}
            </option>
          ))}
        </select>
      </FormField>

      <FormField label="Live Link" error={errors.link?.message}>
        <input className={inputClass} aria-invalid={!!errors.link} placeholder="https://..." {...register("link")} />
      </FormField>

      <FormField label="GitHub Link" error={errors.github?.message}>
        <input className={inputClass} aria-invalid={!!errors.github} placeholder="https://github.com/..." {...register("github")} />
      </FormField>

      <FormField label="Hosting" error={errors.hosting?.message}>
        <input className={inputClass} aria-invalid={!!errors.hosting} {...register("hosting")} />
      </FormField>

      <FormField label="Version Control" error={errors.versionControl?.message}>
        <input className={inputClass} aria-invalid={!!errors.versionControl} {...register("versionControl")} />
      </FormField>
    </div>
  );
};

export default BasicInfoSection;
