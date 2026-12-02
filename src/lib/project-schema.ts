// src/lib/project-schema.ts
import { z } from "zod";

export const CATEGORIES = [
  "Frontend Development",
  "Backend Development",
  "Fullstack Development",
] as const;

const item = z.object({
  name: z.string().trim().min(1, "Name is required"),
  description: z.string().trim().min(1, "Description is required"),
});

export const projectSchema = z.object({
  title: z.string().trim().min(2, "Title at least 2 characters").max(80, "Title at most 100 characters"),
  image: z
    .string()
    .min(1, "Image is required")
    .refine((v) => v.startsWith("/") || /^https?:\/\//.test(v), "Image URL is required"),
  category: z.enum(CATEGORIES),
  description: z.object({
    overview: z.string().trim().min(20, "Overview at least 20 characters"),
    features: z.array(item).min(1, "Features at least one item"),
    technologies: z.array(item).min(1, "Technologies at least one item"),
  }),
  hosting: z.string().trim().min(1, "Hosting "),
  versionControl: z.string().trim().min(1, "Version Control is required"),
  link: z.string().trim().url("Project Link"),
  github: z.string().trim().url("GitHub Link"),
});

export type ProjectInput = z.infer<typeof projectSchema>;

export const emptyProject: ProjectInput = {
  title: "",
  image: "",
  category: "Frontend Development",
  description: { overview: "", features: [], technologies: [] },
  hosting: "Vercel",
  versionControl: "Git, GitHub, & Vs Code",
  link: "",
  github: "",
};
