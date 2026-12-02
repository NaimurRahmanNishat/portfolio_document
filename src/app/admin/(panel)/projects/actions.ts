// src/app/admin/(panel)/projects/actions.ts
"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import * as store from "@/lib/projects";
import { uploadImageToGithub } from "@/lib/upload";
import { projectSchema, type ProjectInput } from "@/lib/project-schema";

export type ActionResult = { error: string } | void;

const refresh = () => {
  revalidatePath("/projects");
  revalidatePath("/admin/projects");
};

const msg = (e: unknown) => (e instanceof Error ? e.message : "কিছু একটা সমস্যা হয়েছে");

export async function uploadProjectImageAction(
  fd: FormData
): Promise<{ url: string } | { error: string }> {
  const file = fd.get("file");
  if (!(file instanceof File)) return { error: "ফাইল পাওয়া যায়নি" };
  try {
    return { url: await uploadImageToGithub(file) };
  } catch (e) {
    return { error: msg(e) };
  }
}

export async function createProjectAction(input: ProjectInput): Promise<ActionResult> {
  const parsed = projectSchema.safeParse(input);
  if (!parsed.success) return { error: "ফর্মের ডাটা সঠিক নয়" };
  try {
    await store.createProject(parsed.data);
  } catch (e) {
    return { error: msg(e) };
  }
  refresh();
  redirect("/admin/projects");
}

export async function updateProjectAction(slug: string, input: ProjectInput): Promise<ActionResult> {
  const parsed = projectSchema.safeParse(input);
  if (!parsed.success) return { error: "ফর্মের ডাটা সঠিক নয়" };
  try {
    await store.updateProject(slug, parsed.data);
  } catch (e) {
    return { error: msg(e) };
  }
  refresh();
  redirect("/admin/projects");
}

export async function deleteProjectAction(slug: string) {
  await store.deleteProject(slug);
  refresh();
}
