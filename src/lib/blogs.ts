// src/lib/blogs.ts
import "server-only";
import { z } from "zod";
import { connection } from "next/server";
import { readJsonFile, writeJsonFile } from "./github-json";
import { blogSchema, type BlogInput } from "./blog-schema";
import { slugify } from "./projects";

export type Blog = BlogInput & { slug: string };

const FILE_PATH = "content/blogs/blogs.json";
const storedSchema = blogSchema.extend({ slug: z.string().min(1) });

// ভুল ফরম্যাটের আইটেম বাদ দেয়, যাতে একটা খারাপ এন্ট্রিতে পুরো পেজ না ভাঙে
const parseList = (raw: unknown): Blog[] => {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((item) => {
    const r = storedSchema.safeParse(item);
    if (!r.success) {
      console.error("blogs.json invalid item:", r.error.message);
      return [];
    }
    return [r.data];
  });
};

export async function getBlogs(): Promise<Blog[]> {
  await connection();
  try {
    const remote = await readJsonFile(FILE_PATH);
    if (remote) return parseList(remote.data).sort((a, b) => b.date.localeCompare(a.date));
  } catch (e) {
    console.error(e);
  }
  return [];
}

export async function getBlog(slug: string) {
  return (await getBlogs()).find((b) => b.slug === slug) ?? null;
}

const today = () => new Date().toISOString().slice(0, 10);

export async function createBlog(data: BlogInput) {
  const list = await getBlogs();
  const base = slugify(data.title) || "blog";
  const slug = list.some((b) => b.slug === base) ? `${base}-${Date.now().toString(36)}` : base;
  const blog: Blog = { ...data, slug, date: data.date || today() };
  await writeJsonFile(FILE_PATH, [blog, ...list], `feat(blogs): add ${data.title}`);
}

export async function updateBlog(slug: string, data: BlogInput) {
  const list = await getBlogs();
  if (!list.some((b) => b.slug === slug)) throw new Error("Blog not found");
  await writeJsonFile(
    FILE_PATH,
    list.map((b) => (b.slug === slug ? { ...data, slug, date: data.date || b.date } : b)),
    `chore(blogs): update ${data.title}`
  );
}

export async function deleteBlog(slug: string) {
  const list = await getBlogs();
  await writeJsonFile(FILE_PATH, list.filter((b) => b.slug !== slug), `chore(blogs): delete ${slug}`);
};