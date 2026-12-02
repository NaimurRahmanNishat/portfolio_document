// src/app/resume/route.ts
import { connection } from "next/server";
import { getHero } from "@/lib/hero";
import { fetchResumeFile } from "@/lib/resume";

export async function GET(req: Request) {
  await connection();
  const fallback = Response.redirect(new URL("/resume.pdf", req.url));

  const { resumePath } = await getHero();
  if (!resumePath) return fallback;

  const res = await fetchResumeFile(resumePath);
  if (!res.ok || !res.body) return fallback;

  return new Response(res.body, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'inline; filename="Naimur_Rahman_Resume.pdf"',
      "Cache-Control": "no-store",
    },
  });
}