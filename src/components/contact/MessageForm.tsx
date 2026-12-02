// src/components/contact/MessageForm.tsx
"use client";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Mail, MessageSquare, User } from "lucide-react";
import { messageSchema, type MessageInput } from "@/lib/contact-schema";
import { sendMessageAction } from "@/app/(common)/contact/actions";

const input =
  "w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/30 aria-invalid:border-red-500/70";

function Label({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <label className="mb-2 flex items-center gap-2.5 text-sm font-medium text-white">
      {icon} {text}
    </label>
  );
}

export default function MessageForm() {
  const [pending, start] = useTransition();
  const [status, setStatus] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<MessageInput>({
    resolver: zodResolver(messageSchema),
    defaultValues: { name: "", email: "", message: "", website: "" },
  });

  const onSubmit = handleSubmit((values) => {
    setStatus(null);
    start(async () => {
      try {
        const res = await sendMessageAction(values);
        if ("error" in res) setStatus({ type: "error", text: res.error });
        else {
          setStatus({ type: "ok", text: "ধন্যবাদ! আপনার মেসেজ পাঠানো হয়েছে।" });
          reset();
        }
      } catch {
        setStatus({ type: "error", text: "মেসেজ পাঠানো যায়নি, আবার চেষ্টা করুন" });
      }
    });
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {/* honeypot: মানুষ দেখে না, বট ভরে ফেলে */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-2499.75 h-0 w-0 opacity-0"
        {...register("website")}
      />

      <div>
        <Label icon={<User size={18} />} text="Full name" />
        <input className={input} placeholder="Enter your name" aria-invalid={!!errors.name} {...register("name")} />
        {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name.message}</p>}
      </div>

      <div>
        <Label icon={<Mail size={18} />} text="Email" />
        <input
          type="email"
          className={input}
          placeholder="Enter your email"
          aria-invalid={!!errors.email}
          {...register("email")}
        />
        {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>}
      </div>

      <div>
        <Label icon={<MessageSquare size={18} />} text="Message" />
        <textarea
          rows={7}
          className={`${input} resize-y`}
          placeholder="Tell me about your project or feedback..."
          aria-invalid={!!errors.message}
          {...register("message")}
        />
        {errors.message && <p className="mt-1 text-xs text-red-400">{errors.message.message}</p>}
      </div>

      {status && (
        <p
          role="status"
          className={`rounded-lg border px-3 py-2 text-sm ${
            status.type === "ok"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
              : "border-red-500/30 bg-red-500/10 text-red-300"
          }`}
        >
          {status.text}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-linear-to-r from-teal-400 via-cyan-500 to-indigo-500 py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-60"
      >
        {pending && <Loader2 size={16} className="animate-spin" />}
        {pending ? "Sending..." : "Send"}
      </button>
    </form>
  );
}