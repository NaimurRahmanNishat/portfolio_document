// src/components/admin/about-form/AboutForm.tsx
"use client";
import { useState, useTransition } from "react";
import { Controller, FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, RotateCcw } from "lucide-react";
import { aboutSchema, type AboutData } from "@/lib/about-schema";
import {
  resetAboutAction,
  updateAboutAction,
  uploadAboutImageAction,
} from "@/app/admin/(panel)/about/actions";
import ImageDropzone from "@/components/admin/project-form/ImageDropzone";
import StringListField from "@/components/admin/hero-form/StringListField";
import { Card, Field, inputClass } from "@/components/admin/hero-form/styles";
import ParagraphsField from "./ParagraphsField";
import SkillGroupsField from "./SkillGroupsField";
import EducationField from "./EducationField";

export default function AboutForm({ initial }: { initial: AboutData }) {
  const [pending, start] = useTransition();
  const [status, setStatus] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const form = useForm<AboutData>({
    resolver: zodResolver(aboutSchema),
    defaultValues: initial,
    mode: "onTouched",
  });
  const {
    register,
    control,
    formState: { errors },
  } = form;

  const run = (fn: () => Promise<{ ok: true } | { error: string }>, okText: string, after?: () => void) =>
    start(async () => {
      setStatus(null);
      try {
        const res = await fn();
        if ("error" in res) setStatus({ type: "error", text: res.error });
        else {
          setStatus({ type: "ok", text: okText });
          after?.();
        }
      } catch {
        setStatus({ type: "error", text: "সেভ করা যায়নি, আবার চেষ্টা করুন" });
      }
    });

  const onSubmit = form.handleSubmit((values) =>
    run(() => updateAboutAction(values), "সেভ হয়েছে। About পেজে আপডেট দেখা যাবে।")
  );

  const onReset = () => {
    if (!confirm("সব ডিফল্টে ফিরিয়ে নেবেন?")) return;
    run(() => resetAboutAction(), "ডিফল্টে ফেরানো হয়েছে।", () => window.location.reload());
  };

  return (
    <FormProvider {...form}>
      <form onSubmit={onSubmit} noValidate className="space-y-6">
        <Card title="Page Header">
          <Field label="Title" error={errors.title?.message}>
            <input className={inputClass} {...register("title")} />
          </Field>
          <Field label="Subtitle" error={errors.subtitle?.message}>
            <textarea rows={2} className={inputClass} {...register("subtitle")} />
          </Field>
        </Card>

        <Card title="Profile Card">
          <Controller
            control={control}
            name="profile.image"
            render={({ field, fieldState }) => (
              <ImageDropzone
                label="Profile Photo"
                value={field.value}
                onChange={field.onChange}
                error={fieldState.error?.message}
                upload={uploadAboutImageAction}
              />
            )}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" error={errors.profile?.name?.message}>
              <input className={inputClass} {...register("profile.name")} />
            </Field>
            <Field label="Role" error={errors.profile?.role?.message}>
              <input className={inputClass} {...register("profile.role")} />
            </Field>
            <Field label="Availability টেক্সট (ফাঁকা রাখলে লুকাবে)">
              <input className={inputClass} {...register("profile.availability")} />
            </Field>
            <Field label="Location">
              <input className={inputClass} {...register("profile.location")} />
            </Field>
            <Field label="Email" error={errors.profile?.email?.message}>
              <input className={inputClass} {...register("profile.email")} />
            </Field>
            <Field label="Username">
              <input className={inputClass} {...register("profile.username")} />
            </Field>
            <Field label="Website" error={errors.profile?.website?.message}>
              <input className={inputClass} placeholder="https://..." {...register("profile.website")} />
            </Field>
          </div>
          <p className="text-xs text-slate-500">
            Download Resume বাটনের CV বদলাতে Home অ্যাডমিন পেজের Resume কার্ড ব্যবহার করুন।
          </p>
        </Card>

        <Card title="My Story">
          <Controller
            control={control}
            name="story.paragraphs"
            render={({ field, fieldState }) => (
              <ParagraphsField
                value={field.value}
                onChange={field.onChange}
                error={fieldState.error?.message ?? errors.story?.paragraphs?.root?.message}
              />
            )}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Primary label" error={errors.story?.primaryCta?.label?.message}>
              <input className={inputClass} {...register("story.primaryCta.label")} />
            </Field>
            <Field label="Primary link" error={errors.story?.primaryCta?.href?.message}>
              <input className={inputClass} {...register("story.primaryCta.href")} />
            </Field>
            <Field label="Secondary label" error={errors.story?.secondaryCta?.label?.message}>
              <input className={inputClass} {...register("story.secondaryCta.label")} />
            </Field>
            <Field label="Secondary link" error={errors.story?.secondaryCta?.href?.message}>
              <input className={inputClass} {...register("story.secondaryCta.href")} />
            </Field>
          </div>
        </Card>

        <Card title="Skills & Expertise">
          <SkillGroupsField />
        </Card>

        <Card title="Interests & Hobbies">
          <Controller
            control={control}
            name="interests"
            render={({ field }) => (
              <StringListField label="Interests" value={field.value} onChange={field.onChange} placeholder="Coding" />
            )}
          />
        </Card>

        <Card title="Education">
          <EducationField />
        </Card>

        {status && (
          <p
            className={`rounded-lg border px-3 py-2 text-sm ${
              status.type === "ok"
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                : "border-red-500/30 bg-red-500/10 text-red-300"
            }`}
          >
            {status.text}
          </p>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={pending}
            className="inline-flex items-center gap-2 rounded-lg bg-linear-to-r from-violet-600 to-fuchsia-600 px-6 py-2.5 text-sm font-medium text-white disabled:opacity-50"
          >
            {pending && <Loader2 size={16} className="animate-spin" />}
            {pending ? "Saving..." : "Save Changes"}
          </button>
          <button
            type="button"
            onClick={onReset}
            disabled={pending}
            className="inline-flex items-center gap-2 rounded-lg border border-red-500/30 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 disabled:opacity-50"
          >
            <RotateCcw size={15} /> Reset to default
          </button>
        </div>
      </form>
    </FormProvider>
  );
};
