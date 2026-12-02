// src/app/admin/(panel)/blogs/actions.ts
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import * as store from "@/lib/blogs";
import { blogSchema, type BlogInput } from "@/lib/blog-schema";
import { uploadImageToGithub } from "@/lib/upload";

export type ActionResult = { error: string } | void;

const msg = (e: unknown) => (e instanceof Error ? e.message : "কিছু একটা সমস্যা হয়েছে");
const refresh = () => {
  revalidatePath("/blogs");
  revalidatePath("/admin/blogs");
};

export async function uploadBlogImageAction(
  fd: FormData
): Promise<{ url: string } | { error: string }> {
  const file = fd.get("file");
  if (!(file instanceof File)) return { error: "ফাইল পাওয়া যায়নি" };
  try {
    return { url: await uploadImageToGithub(file, "blogs") };
  } catch (e) {
    return { error: msg(e) };
  }
}

export async function createBlogAction(input: BlogInput): Promise<ActionResult> {
  const parsed = blogSchema.safeParse(input);
  if (!parsed.success) return { error: "ফর্মের ডাটা সঠিক নয়" };
  try {
    await store.createBlog(parsed.data);
  } catch (e) {
    return { error: msg(e) };
  }
  refresh();
  redirect("/admin/blogs");
}

export async function updateBlogAction(slug: string, input: BlogInput): Promise<ActionResult> {
  const parsed = blogSchema.safeParse(input);
  if (!parsed.success) return { error: "ফর্মের ডাটা সঠিক নয়" };
  try {
    await store.updateBlog(slug, parsed.data);
  } catch (e) {
    return { error: msg(e) };
  }
  refresh();
  redirect("/admin/blogs");
}

export async function deleteBlogAction(slug: string) {
  await store.deleteBlog(slug);
  refresh();
};
