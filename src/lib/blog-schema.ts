// src/lib/blog-schema.ts
import { z } from "zod";

export const BLOG_CATEGORIES = [
  "Industry News",
  "DevOps & Deployment",
  "Tools & Resources",
  "Project Showcases",
  "Career Development",
  "Tech Tutorials",
  "Programming Tips",
  "Backend Development",
  "Frontend Development",
] as const;

const optImage = z
  .string()
  .refine((v) => v === "" || v.startsWith("/") || /^https?:\/\//.test(v), "সঠিক ছবির পাথ নয়");

export const blogSchema = z.object({
  title: z.string().trim().min(3, "কমপক্ষে ৩ অক্ষর দিন").max(120, "সর্বোচ্চ ১২০ অক্ষর"),
  excerpt: z.string().trim().min(10, "কমপক্ষে ১০ অক্ষর দিন").max(200, "সর্বোচ্চ ২০০ অক্ষর"),
  category: z.string().trim().min(1, "Category দিন").max(30, "সর্বোচ্চ ৩০ অক্ষর"),
  image: optImage,
  author: z.object({
    name: z.string().trim().min(1, "লেখকের নাম দিন"),
    image: optImage,
  }),
  // ফাঁকা থাকলে সেভের সময় আজকের তারিখ বসবে
  date: z.string().refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v), "তারিখ সঠিক নয়"),
  content: z.string().trim().min(20, "কমপক্ষে ২০ অক্ষর লিখুন"),
});

export type BlogInput = z.infer<typeof blogSchema>;

export const emptyBlog: BlogInput = {
  title: "",
  excerpt: "",
  category: "Tech Tutorials",
  image: "",
  author: { name: "Naimur Rahman", image: "" },
  date: "",
  content: "",
};
