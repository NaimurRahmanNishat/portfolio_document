// src/components/admin/project-form/OverviewSection.tsx
"use client";
import { useFormContext } from "react-hook-form";
import type { ProjectInput } from "@/lib/project-schema";
import FormField from "./FormField";
import { inputClass } from "./styles";

const OverviewSection =() => {
  const {
    register,
    formState: { errors },
  } = useFormContext<ProjectInput>();

  return (
    <FormField label="Overview" error={errors.description?.overview?.message}>
      <textarea
        rows={4}
        className={inputClass}
        aria-invalid={!!errors.description?.overview}
        {...register("description.overview")}
      />
    </FormField>
  );
};

export default OverviewSection;
