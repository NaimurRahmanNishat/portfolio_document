// src/components/admin/project-form/ImageSection.tsx
"use client";
import { Controller, useFormContext } from "react-hook-form";
import type { ProjectInput } from "@/lib/project-schema";
import ImageDropzone from "./ImageDropzone";

const ImageSection = () => {
  const { control } = useFormContext<ProjectInput>();
  return (
    <Controller
      control={control}
      name="image"
      render={({ field, fieldState }) => (
        <ImageDropzone value={field.value} onChange={field.onChange} error={fieldState.error?.message} />
      )}
    />
  );
};

export default ImageSection;
