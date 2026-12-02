// src/components/admin/contact-form/ContactAdminForm.tsx
"use client";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, RotateCcw } from "lucide-react";
import { contactSchema, type ContactData } from "@/lib/contact-schema";
import { resetContactAction, updateContactAction } from "@/app/admin/(panel)/contact/actions";
import { Card, Field, inputClass } from "@/components/admin/hero-form/styles";

export default function ContactAdminForm({ initial }: { initial: ContactData }) {
  const [pending, start] = useTransition();
  const [status, setStatus] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ContactData>({
    resolver: zodResolver(contactSchema),
    defaultValues: initial,
    mode: "onTouched",
  });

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

  const onSubmit = handleSubmit((v) =>
    run(() => updateContactAction(v), "সেভ হয়েছে। Contact পেজে আপডেট দেখা যাবে।")
  );

  const onReset = () => {
    if (!confirm("সব ডিফল্টে ফিরিয়ে নেবেন?")) return;
    run(() => resetContactAction(), "ডিফল্টে ফেরানো হয়েছে।", () => window.location.reload());
  };

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <Card title="Page Header">
        <Field label="Title" error={errors.title?.message}>
          <input className={inputClass} {...register("title")} />
        </Field>
        <Field label="Subtitle" error={errors.subtitle?.message}>
          <textarea rows={2} className={inputClass} {...register("subtitle")} />
        </Field>
        <Field label="মেসেজ ফর্মের হেডিং" error={errors.formHeading?.message}>
          <input className={inputClass} {...register("formHeading")} />
        </Field>
      </Card>

      <Card title="Contact Information">
        <p className="text-sm text-slate-400">ফাঁকা রাখলে ওই সারি পেজে দেখাবে না।</p>
        <Field label="কার্ডের হেডিং" error={errors.infoHeading?.message}>
          <input className={inputClass} {...register("infoHeading")} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email" error={errors.email?.message}>
            <input className={inputClass} {...register("email")} />
          </Field>
          <Field label="Phone">
            <input className={inputClass} {...register("phone")} />
          </Field>
          <Field label="Location">
            <input className={inputClass} {...register("location")} />
          </Field>
          <Field label="Availability">
            <input className={inputClass} {...register("availability")} />
          </Field>
        </div>
      </Card>

      <Card title="Social Links">
        <p className="text-sm text-slate-400">ফাঁকা রাখলে ওই বাটন দেখাবে না।</p>
        <Field label="কার্ডের হেডিং" error={errors.socialHeading?.message}>
          <input className={inputClass} {...register("socialHeading")} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="GitHub" error={errors.socials?.github?.message}>
            <input className={inputClass} placeholder="https://github.com/..." {...register("socials.github")} />
          </Field>
          <Field label="LinkedIn" error={errors.socials?.linkedin?.message}>
            <input className={inputClass} placeholder="https://linkedin.com/in/..." {...register("socials.linkedin")} />
          </Field>
          <Field label="Facebook" error={errors.socials?.facebook?.message}>
            <input className={inputClass} placeholder="https://facebook.com/..." {...register("socials.facebook")} />
          </Field>
        </div>
        <Field label="Response time ব্যাজ (ফাঁকা রাখলে লুকাবে)">
          <input className={inputClass} {...register("responseTime")} />
        </Field>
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
  );
}