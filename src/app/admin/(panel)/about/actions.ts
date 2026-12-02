// src/app/admin/(panel)/about/actions.ts
"use server";
import { revalidatePath } from "next/cache";
import { saveAbout } from "@/lib/about";
import { aboutSchema, defaultAbout, type AboutData } from "@/lib/about-schema";
import { uploadImageToGithub } from "@/lib/upload";

export type AboutResult = { ok: true } | { error: string };

const msg = (e: unknown) => (e instanceof Error ? e.message : "কিছু একটা সমস্যা হয়েছে");
const refresh = () => {
  revalidatePath("/about");
  revalidatePath("/admin/about");
};

export async function uploadAboutImageAction(
  fd: FormData
): Promise<{ url: string } | { error: string }> {
  const file = fd.get("file");
  if (!(file instanceof File)) return { error: "ফাইল পাওয়া যায়নি" };
  try {
    return { url: await uploadImageToGithub(file, "about") };
  } catch (e) {
    return { error: msg(e) };
  }
}

export async function updateAboutAction(input: AboutData): Promise<AboutResult> {
  const parsed = aboutSchema.safeParse(input);
  if (!parsed.success) return { error: "ফর্মের ডাটা সঠিক নয়" };
  try {
    await saveAbout(parsed.data);
  } catch (e) {
    return { error: msg(e) };
  }
  refresh();
  return { ok: true };
}

export async function resetAboutAction(): Promise<AboutResult> {
  try {
    await saveAbout(defaultAbout, "chore(about): reset to default");
  } catch (e) {
    return { error: msg(e) };
  }
  refresh();
  return { ok: true };
};
