// src/lib/about.ts
import "server-only";
import { connection } from "next/server";
import { readJsonFile, writeJsonFile } from "./github-json";
import { aboutSchema, defaultAbout, type AboutData } from "./about-schema";

const FILE_PATH = "content/pages/about.json";

export async function getAbout(): Promise<AboutData> {
  await connection();
  try {
    const remote = await readJsonFile(FILE_PATH);
    if (remote) {
      const parsed = aboutSchema.safeParse(remote.data);
      if (parsed.success) return parsed.data;
      console.error("about.json invalid:", parsed.error.message);
    }
  } catch (e) {
    console.error(e);
  }
  return defaultAbout;
}

export async function saveAbout(data: AboutData, message = "chore(about): update about page") {
  await writeJsonFile(FILE_PATH, data, message);
}