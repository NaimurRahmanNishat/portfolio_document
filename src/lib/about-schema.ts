// src/lib/about-schema.ts
import { z } from "zod";

export const SKILL_COLORS = ["blue", "green", "purple", "pink", "amber", "cyan"] as const;

const optUrl = z
  .string()
  .trim()
  .refine((v) => v === "" || /^https?:\/\//.test(v), "সঠিক URL দিন (https://...)");

const optEmail = z
  .string()
  .trim()
  .refine((v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "সঠিক ইমেইল দিন");

const optImage = z
  .string()
  .refine((v) => v === "" || v.startsWith("/") || /^https?:\/\//.test(v), "সঠিক ছবির পাথ নয়");

const cta = z.object({
  label: z.string().trim().min(1, "লেবেল দিন"),
  href: z.string().trim().min(1, "লিংক দিন"),
});

export const aboutSchema = z.object({
  title: z.string().trim().min(1, "Title দিন"),
  subtitle: z.string().trim().min(1, "Subtitle দিন"),
  profile: z.object({
    image: optImage,
    availability: z.string().trim(),
    name: z.string().trim().min(2, "নাম দিন"),
    role: z.string().trim().min(1, "Role দিন"),
    location: z.string().trim(),
    email: optEmail,
    username: z.string().trim(),
    website: optUrl,
  }),
  story: z.object({
    paragraphs: z.array(z.string().trim().min(1, "ফাঁকা প্যারাগ্রাফ মুছুন")).min(1, "কমপক্ষে একটি প্যারাগ্রাফ দিন"),
    primaryCta: cta,
    secondaryCta: cta,
  }),
  skillGroups: z.array(
    z.object({
      name: z.string().trim().min(1, "গ্রুপের নাম দিন"),
      color: z.enum(SKILL_COLORS),
      items: z.array(z.string().trim().min(1, "ফাঁকা স্কিল মুছুন")),
    })
  ),
  interests: z.array(z.string().trim().min(1, "ফাঁকা আইটেম মুছুন")),
  education: z.array(
    z.object({
      degree: z.string().trim().min(1, "ডিগ্রির নাম দিন"),
      institution: z.string().trim().min(1, "প্রতিষ্ঠানের নাম দিন"),
      period: z.string().trim(),
      description: z.string().trim(),
      grade: z.string().trim(),
    })
  ),
});

export type AboutData = z.infer<typeof aboutSchema>;

export const defaultAbout: AboutData = {
  title: "About Me",
  subtitle: "A passionate developer dedicated to crafting beautiful, functional web experiences",
  profile: {
    image: "",
    availability: "Available for Projects",
    name: "Naimur Rahman",
    role: "Software Engineer",
    location: "Rangpur, Bangladesh",
    email: "naimurrahmun34@gmail.com",
    username: "naimurrahman",
    website: "https://portfolios-sable-five.vercel.app",
  },
  story: {
    paragraphs: [
      "I'm a passionate full-stack developer with over 3+ years of experience building modern web applications. I specialize in React, Next.js, Node.js, and MongoDB, creating seamless user experiences with clean, efficient code. My journey in tech began with a curiosity about how websites work, which led me to pursue a degree in Computer Science and Engineering.",
      "Beyond coding, I'm deeply interested in UI/UX design principles and believe that great software should not only function flawlessly but also delight users with intuitive interfaces. I'm constantly learning new technologies and techniques to stay at the forefront of web development.",
    ],
    primaryCta: { label: "View Projects", href: "/projects" },
    secondaryCta: { label: "Contact Me", href: "/contact" },
  },
  skillGroups: [
    {
      name: "Frontend",
      color: "blue",
      items: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Redux", "Framer Motion", "JavaScript", "Bootstrap5"],
    },
    {
      name: "Backend",
      color: "green",
      items: ["Node.js", "Express", "MongoDB", "Mongoose", "MySQL", "SQL", "Django", "REST API"],
    },
    {
      name: "Tools & Others",
      color: "purple",
      items: ["Git", "AWS", "Firebase", "Supabase", "Postman", "Vercel", "Figma", "CI/CD"],
    },
  ],
  interests: ["Open Source", "Travel", "Coding", "Music", "Reading", "Coffee", "Gaming"],
  education: [
    {
      degree: "B.Sc. in Computer Science & Engineering",
      institution: "Dhaka International University",
      period: "2021 - Present",
      description: "Focused on software engineering, algorithms, and web technologies",
      grade: "CGPA: 3.4/4.00",
    },
  ],
};
