// src/lib/hero-schema.ts
import { z } from "zod";

export const ICONS = ["Code", "Cpu", "Database", "GitBranch", "Globe", "Layers"] as const;
export const COLORS = ["cyan", "violet", "emerald", "sky", "pink", "amber"] as const;

const badge = z.object({
  label: z.string().trim().min(1, "লেবেল দিন").max(20, "সর্বোচ্চ ২০ অক্ষর"),
  icon: z.enum(ICONS),
  color: z.enum(COLORS),
  x: z.number({ message: "সংখ্যা দিন" }).min(-30).max(100),
  y: z.number({ message: "সংখ্যা দিন" }).min(0).max(100),
  depth: z.number({ message: "সংখ্যা দিন" }).min(0).max(150),
});

const cta = z.object({
  label: z.string().trim().min(1, "লেবেল দিন"),
  href: z.string().trim().min(1, "লিংক দিন"),
});

const socialUrl = z
  .string()
  .trim()
  .refine((v) => v === "" || /^https?:\/\//.test(v), "Provide a valid URL (https://...)"); 

export const heroSchema = z.object({
  name: z.string().trim().min(2, "নাম দিন"),
  roles: z.array(z.string().trim().min(1)).min(1, "কমপক্ষে একটি Role দিন"),
  description: z.string().trim().min(10, "কমপক্ষে ১০ অক্ষর দিন"),
  primaryCta: cta,
  secondaryCta: cta,
  skills: z.array(z.string().trim().min(1)),
  badges: z.array(badge).max(10, "সর্বোচ্চ ১০টি Badge"),
  code: z.object({
    role: z.string().trim().min(1, "Role দিন"),
    stack: z.array(z.string().trim().min(1)),
    available: z.boolean(),
  }),
  socials: z.object({
    github: socialUrl,
    facebook: socialUrl,
    linkedin: socialUrl,
    twitter: socialUrl,
    instagram: socialUrl,
  }),
    resumePath: z.string(),
});



export type HeroData = z.infer<typeof heroSchema>;
export type HeroBadge = HeroData["badges"][number];

export const defaultHero: HeroData = {
  name: "Naimur Rahman",
  roles: ["Senior Software Engineer", "Lead Developer", "Full-Stack Developer"],
  description:
    "Building high-performance web applications with seamless GitHub API markdown storage architectures.",
  primaryCta: { label: "View Projects", href: "/projects" },
  secondaryCta: { label: "Contact Me", href: "/contact" },
  skills: ["Next.js", "React", "TypeScript", "Node.js", "Tailwind"],
  badges: [
    { label: "React", icon: "Code", color: "cyan", x: 0, y: 8, depth: 90 },
    { label: "Docker", icon: "Code", color: "cyan", x: -20, y: 40, depth: 80 },
    { label: "Next.js", icon: "Globe", color: "violet", x: 80, y: 16, depth: 40 },
    { label: "Node.js", icon: "Database", color: "emerald", x: 0, y: 70, depth: 70 },
    { label: "Django", icon: "Layers", color: "sky", x: 85, y: 60, depth: 100 },
    { label: "TypeScript", icon: "Layers", color: "sky", x: 70, y: 88, depth: 100 },
    { label: "Git", icon: "GitBranch", color: "pink", x: 24, y: 94, depth: 20 },
    { label: "API", icon: "Cpu", color: "amber", x: 55, y: 0, depth: 60 },
  ],
  code: { role: "Software Engineer", stack: ["Next.js", "Django"], available: true },
  socials: {
    github: "https://github.com/NaimurRahmanNishat",
    facebook: "https://www.facebook.com/profile.php?id=61596045790043", 
    linkedin: "https://www.linkedin.com/in/naimur-rahman-0a8046381", 
    twitter: "https://x.com/naimurrahmun34", 
    instagram: "https://www.instagram.com/34naimurrahman",  
  },
    resumePath: "",
};
