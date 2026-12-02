// src/components/admin/blog-form/BlogForm.tsx
"use client";
import { useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { BLOG_CATEGORIES, blogSchema, emptyBlog, type BlogInput } from "@/lib/blog-schema";
import { uploadBlogImageAction } from "@/app/admin/(panel)/blogs/actions";
import ImageDropzone from "@/components/admin/project-form/ImageDropzone";
import { Field, inputClass } from "@/components/admin/hero-form/styles";

type Props = {
  initial?: BlogInput;
  action: (data: BlogInput) => Promise<{ error: string } | void>;
  submitLabel: string;
};

export default function BlogForm({ initial, action, submitLabel }: Props) {
  const [pending, start] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<BlogInput>({
    resolver: zodResolver(blogSchema),
    defaultValues: initial ?? emptyBlog,
    mode: "onTouched",
  });
  const {
    register,
    control,
    formState: { errors },
  } = form;

  const onSubmit = form.handleSubmit((values) => {
    setServerError(null);
    start(async () => {
      try {
        const res = await action(values);
        if (res?.error) setServerError(res.error);
      } catch {
        setServerError("সেভ করা যায়নি, আবার চেষ্টা করুন");
      }
    });
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6 rounded-2xl border border-white/10 bg-white/4 p-6">
      <Controller
        control={control}
        name="image"
        render={({ field, fieldState }) => (
          <ImageDropzone
            label="Cover Image"
            value={field.value}
            onChange={field.onChange}
            error={fieldState.error?.message}
            upload={uploadBlogImageAction}
          />
        )}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Field label="Title" error={errors.title?.message}>
            <input className={inputClass} aria-invalid={!!errors.title} {...register("title")} />
          </Field>
        </div>

        <Field label="Category (তালিকা থেকে বাছুন বা নতুন লিখুন)" error={errors.category?.message}>
          <input className={inputClass} list="blog-categories" {...register("category")} />
          <datalist id="blog-categories">
            {BLOG_CATEGORIES.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </Field>

        <Field label="তারিখ (ফাঁকা রাখলে আজকের তারিখ)" error={errors.date?.message}>
          <input type="date" className={inputClass} {...register("date")} />
        </Field>

        <Field label="Author নাম" error={errors.author?.name?.message}>
          <input className={inputClass} {...register("author.name")} />
        </Field>

        <Field label="Author ছবির পাথ/URL (ঐচ্ছিক)" error={errors.author?.image?.message}>
          <input className={inputClass} placeholder="/me.png" {...register("author.image")} />
        </Field>
      </div>

      <Field label="Short Description (কার্ডে দেখাবে)" error={errors.excerpt?.message}>
        <input className={inputClass} aria-invalid={!!errors.excerpt} {...register("excerpt")} />
      </Field>

      <Field label="লেখা (Content)" error={errors.content?.message}>
        <textarea
          rows={16}
          className={`${inputClass} font-mono`}
          aria-invalid={!!errors.content}
          {...register("content")}
        />
        <p className="text-xs text-slate-500">
          ফাঁকা লাইন দিয়ে প্যারাগ্রাফ আলাদা করুন। <code>## হেডিং</code>, <code>### সাব-হেডিং</code>,{" "}
          <code>- লিস্ট</code> এবং <code>```</code> দিয়ে কোড ব্লক চলবে।
        </p>
      </Field>

      {serverError && (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
          {serverError}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center gap-2 rounded-lg bg-linear-to-r from-violet-600 to-fuchsia-600 px-6 py-2.5 text-sm font-medium text-white disabled:opacity-50"
      >
        {pending && <Loader2 size={16} className="animate-spin" />}
        {pending ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}
