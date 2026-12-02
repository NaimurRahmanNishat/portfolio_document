// src/components/admin/project-form/ProjectForm.tsx
"use client";
import { useState, useTransition } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { emptyProject, projectSchema, type ProjectInput } from "@/lib/project-schema";
import BasicInfoSection from "./BasicInfoSection";
import ImageSection from "./ImageSection";
import OverviewSection from "./OverviewSection";
import ItemsFieldArray from "./ItemsFieldArray";
import SubmitBar from "./SubmitBar";

type Props = {
  initial?: ProjectInput;
  action: (data: ProjectInput) => Promise<{ error: string } | void>;
  submitLabel: string;
};

const ProjectForm = ({ initial, action, submitLabel }: Props) => {
  const [pending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<ProjectInput>({
    resolver: zodResolver(projectSchema),
    defaultValues: initial ?? emptyProject,
    mode: "onTouched",
  });

  const onSubmit = form.handleSubmit((values) => {
    setServerError(null);
    startTransition(async () => {
      try {
        const res = await action(values);
        if (res?.error) setServerError(res.error);
      } catch {
        setServerError("সেভ করা যায়নি, আবার চেষ্টা করুন");
      }
    });
  });

  return (
    <FormProvider {...form}>
      <form onSubmit={onSubmit} noValidate className="space-y-6 rounded-2xl border border-white/10 bg-white/4 p-6">
        <BasicInfoSection />
        <ImageSection />
        <OverviewSection />
        <ItemsFieldArray name="description.features" label="Features" />
        <ItemsFieldArray name="description.technologies" label="Technologies" />
        <SubmitBar label={submitLabel} pending={pending} error={serverError} />
      </form>
    </FormProvider>
  );
}

export default ProjectForm;
