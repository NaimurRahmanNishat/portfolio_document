// src/app/(common)/contact/actions.ts
"use server";

import { sendContactMail } from "@/lib/mail";
import { messageSchema, type MessageInput } from "@/lib/contact-schema";

export async function sendMessageAction(
  input: MessageInput
): Promise<{ ok: true } | { error: string }> {
  const parsed = messageSchema.safeParse(input);
  if (!parsed.success) {
    // honeypot ভরা থাকলে বটকে সফল দেখিয়ে বিদায় করি
    if (input?.website) return { ok: true };
    return { error: "ফর্মের তথ্য সঠিক নয়" };
  }
  try {
    await sendContactMail(parsed.data);
    return { ok: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "কিছু একটা সমস্যা হয়েছে" };
  }
}
