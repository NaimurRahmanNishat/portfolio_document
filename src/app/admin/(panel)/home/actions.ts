// src/app/admin/(panel)/home/actions.ts
"use server";
import { revalidatePath } from "next/cache";
import { getHero, saveHero } from "@/lib/hero";
import { deleteResumeFile, uploadResumePdf } from "@/lib/resume";
import { defaultHero, heroSchema, type HeroData } from "@/lib/hero-schema";

export type HeroResult = { ok: true } | { error: string };

const msg = (e: unknown) => (e instanceof Error ? e.message : "কিছু একটা সমস্যা হয়েছে");
const refresh = () => {
  revalidatePath("/");
  revalidatePath("/admin/home");
};

export async function updateHeroAction(input: HeroData): Promise<HeroResult> {
  const parsed = heroSchema.safeParse(input);
  if (!parsed.success) return { error: "ফর্মের ডাটা সঠিক নয়" };
  try {
    await saveHero(parsed.data);
  } catch (e) {
    return { error: msg(e) };
  }
  refresh();
  return { ok: true };
}

export async function resetHeroAction(): Promise<HeroResult> {
  try {
    await saveHero(defaultHero, "chore(home): reset hero to default");
  } catch (e) {
    return { error: msg(e) };
  }
  refresh();
  return { ok: true };
};


export async function uploadResumeAction(
  fd: FormData
): Promise<{ path: string } | { error: string }> {
  const file = fd.get("file");
  if (!(file instanceof File)) return { error: "ফাইল পাওয়া যায়নি" };
  try {
    const hero = await getHero();
    const path = await uploadResumePdf(file);
    await saveHero({ ...hero, resumePath: path }, "chore(home): update resume");
    if (hero.resumePath) await deleteResumeFile(hero.resumePath).catch(() => {});
    refresh();
    return { path };
  } catch (e) {
    return { error: msg(e) };
  }
}

export async function removeResumeAction(): Promise<HeroResult> {
  try {
    const hero = await getHero();
    await saveHero({ ...hero, resumePath: "" }, "chore(home): remove resume");
    if (hero.resumePath) await deleteResumeFile(hero.resumePath).catch(() => {});
  } catch (e) {
    return { error: msg(e) };
  }
  refresh();
  return { ok: true };
}
