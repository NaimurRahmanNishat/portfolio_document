// src/app/admin/(panel)/contact/actions.ts
"use server";

import { revalidatePath } from "next/cache";
import { saveContact } from "@/lib/contact";
import { contactSchema, defaultContact, type ContactData } from "@/lib/contact-schema";

export type ContactResult = { ok: true } | { error: string };

const msg = (e: unknown) => (e instanceof Error ? e.message : "কিছু একটা সমস্যা হয়েছে");
const refresh = () => {
  revalidatePath("/contact");
  revalidatePath("/admin/contact");
};

export async function updateContactAction(input: ContactData): Promise<ContactResult> {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) return { error: "ফর্মের ডাটা সঠিক নয়" };
  try {
    await saveContact(parsed.data);
  } catch (e) {
    return { error: msg(e) };
  }
  refresh();
  return { ok: true };
}

export async function resetContactAction(): Promise<ContactResult> {
  try {
    await saveContact(defaultContact, "chore(contact): reset to default");
  } catch (e) {
    return { error: msg(e) };
  }
  refresh();
  return { ok: true };
}
