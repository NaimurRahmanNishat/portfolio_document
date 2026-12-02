// src/lib/contact-schema.ts
import { z } from "zod";

const optUrl = z
  .string()
  .trim()
  .refine((v) => v === "" || /^https?:\/\//.test(v), "সঠিক URL দিন (https://...)");

const optEmail = z
  .string()
  .trim()
  .refine((v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "সঠিক ইমেইল দিন");

export const contactSchema = z.object({
  title: z.string().trim().min(1, "Title দিন"),
  subtitle: z.string().trim().min(1, "Subtitle দিন"),
  formHeading: z.string().trim().min(1, "ফর্মের হেডিং দিন"),
  infoHeading: z.string().trim().min(1, "হেডিং দিন"),
  email: optEmail,
  phone: z.string().trim(),
  location: z.string().trim(),
  availability: z.string().trim(),
  socialHeading: z.string().trim().min(1, "হেডিং দিন"),
  socials: z.object({
    github: optUrl,
    linkedin: optUrl,
    facebook: optUrl,
  }),
  responseTime: z.string().trim(),
});

export type ContactData = z.infer<typeof contactSchema>;

export const defaultContact: ContactData = {
  title: "Get In Touch",
  subtitle:
    "Have a project in mind or want to collaborate? Feel free to reach out through the form below or via my contact information.",
  formHeading: "Send a Message",
  infoHeading: "Contact Information",
  email: "naimurrahmun34@gmail.com",
  phone: "+8801568450889",
  location: "Rangpur, Bangladesh",
  availability: "All Time",
  socialHeading: "Contact With Me",
  socials: {
    github: "https://github.com/NaimurRahmanNishat",
    linkedin: "",
    facebook: "",
  },
  responseTime: "Response time: 24 hours",
};

// ভিজিটরের মেসেজ ফর্ম
export const messageSchema = z.object({
  name: z.string().trim().min(2, "নাম দিন").max(80, "সর্বোচ্চ ৮০ অক্ষর"),
  email: z.string().trim().email("সঠিক ইমেইল দিন"),
  message: z.string().trim().min(10, "কমপক্ষে ১০ অক্ষর লিখুন").max(2000, "সর্বোচ্চ ২০০০ অক্ষর"),
  website: z.string().max(0).optional(), 
});

export type MessageInput = z.infer<typeof messageSchema>;