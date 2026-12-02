// src/components/admin/hero-form/HeroForm.tsx
"use client";
import { useState, useTransition } from "react";
import { Controller, FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, RotateCcw } from "lucide-react";
import { heroSchema, type HeroData } from "@/lib/hero-schema";
import { resetHeroAction, updateHeroAction } from "@/app/admin/(panel)/home/actions";
import StringListField from "./StringListField";
import BadgesFieldArray from "./BadgesFieldArray";
import { Card, Field, inputClass } from "./styles";
import ResumeUpload from "./ResumeUpload";

export default function HeroForm({ initial }: { initial: HeroData }) {
  const [pending, start] = useTransition();
  const [status, setStatus] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const form = useForm<HeroData>({
    resolver: zodResolver(heroSchema),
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
    run(() => updateHeroAction(values), "সেভ হয়েছে। মেইন সাইটে আপডেট দেখা যাবে।")
  );

  const onReset = () => {
    if (!confirm("সব ডিফল্টে ফিরিয়ে নেবেন?")) return;
    run(async () => {
      const res = await resetHeroAction();
      return res;
    }, "ডিফল্টে ফেরানো হয়েছে।", () => window.location.reload());
  };

  return (
    <FormProvider {...form}>
      <form onSubmit={onSubmit} noValidate className="space-y-6">
        <Card title="Intro">
          <Field label="Name" error={errors.name?.message}>
            <input className={inputClass} aria-invalid={!!errors.name} {...register("name")} />
          </Field>
          <Field label="Description" error={errors.description?.message}>
            <textarea rows={3} className={inputClass} aria-invalid={!!errors.description} {...register("description")} />
          </Field>
          <Controller
            control={control}
            name="roles"
            render={({ field, fieldState }) => (
              <StringListField
                label="Roles (ঘুরে ঘুরে দেখায়)"
                value={field.value}
                onChange={field.onChange}
                error={fieldState.error?.message}
                placeholder="Full-Stack Developer"
              />
            )}
          />
        </Card>

        <Card title="Buttons">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Primary label" error={errors.primaryCta?.label?.message}>
              <input className={inputClass} {...register("primaryCta.label")} />
            </Field>
            <Field label="Primary link" error={errors.primaryCta?.href?.message}>
              <input className={inputClass} {...register("primaryCta.href")} />
            </Field>
            <Field label="Secondary label" error={errors.secondaryCta?.label?.message}>
              <input className={inputClass} {...register("secondaryCta.label")} />
            </Field>
            <Field label="Secondary link" error={errors.secondaryCta?.href?.message}>
              <input className={inputClass} {...register("secondaryCta.href")} />
            </Field>
          </div>
        </Card>

        <Card title="Skills">
          <Controller
            control={control}
            name="skills"
            render={({ field }) => (
              <StringListField label="Skill ট্যাগ" value={field.value} onChange={field.onChange} placeholder="Next.js" />
            )}
          />
        </Card>
                <Card title="Social Links">
          <p className="text-sm text-slate-400">ফাঁকা রাখলে হিরোতে ওই আইকন দেখাবে না।</p>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="GitHub" error={errors.socials?.github?.message}>
              <input
                className={inputClass}
                placeholder="https://github.com/NaimurRahmanNishat"
                aria-invalid={!!errors.socials?.github}
                {...register("socials.github")}
              />
            </Field>
            <Field label="Facebook" error={errors.socials?.facebook?.message}>
              <input
                className={inputClass}
                placeholder="https://www.facebook.com/profile.php?id=61596045790043"
                aria-invalid={!!errors.socials?.facebook}
                {...register("socials.facebook")}
              />
            </Field>
            <Field label="LinkedIn" error={errors.socials?.linkedin?.message}>
              <input
                className={inputClass}
                placeholder="https://www.linkedin.com/in/naimur-rahman-0a8046381"
                aria-invalid={!!errors.socials?.linkedin}
                {...register("socials.linkedin")}
              />
            </Field>
            <Field label="X (Twitter)" error={errors.socials?.twitter?.message}>
              <input
                className={inputClass}
                placeholder="https://x.com/naimurrahmun34"
                aria-invalid={!!errors.socials?.twitter}
                {...register("socials.twitter")}
              />
            </Field>
            <Field label="Instagram" error={errors.socials?.instagram?.message}>
              <input
                className={inputClass}
                placeholder="https://www.instagram.com/34naimurrahman"
                aria-invalid={!!errors.socials?.instagram}
                {...register("socials.instagram")}
              />
            </Field>
          </div>
        </Card>

        <Card title="Resume (CV)">
          <ResumeUpload />
        </Card>

        <Card title="Code Card">
          <Field label="Role" error={errors.code?.role?.message}>
            <input className={inputClass} {...register("code.role")} />
          </Field>
          <Controller
            control={control}
            name="code.stack"
            render={({ field }) => (
              <StringListField label="Stack" value={field.value} onChange={field.onChange} placeholder="Django" />
            )}
          />
          <label className="flex items-center gap-2 text-sm text-slate-300">
            <input type="checkbox" className="h-4 w-4 accent-violet-500" {...register("code.available")} />
            available: true
          </label>
        </Card>

        <Card title="Floating Tech Badges">
          <BadgesFieldArray />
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
