// src/lib/contact.ts
import "server-only";
import { connection } from "next/server";
import { readJsonFile, writeJsonFile } from "./github-json";
import { contactSchema, defaultContact, type ContactData } from "./contact-schema";

const FILE_PATH = "content/pages/contact.json";

export async function getContact(): Promise<ContactData> {
  await connection();
  try {
    const remote = await readJsonFile(FILE_PATH);
    if (remote) {
      const parsed = contactSchema.safeParse(remote.data);
      if (parsed.success) return parsed.data;
      console.error("contact.json invalid:", parsed.error.message);
    }
  } catch (e) {
    console.error(e);
  }
  return defaultContact;
}

export async function saveContact(data: ContactData, message = "chore(contact): update contact page") {
  await writeJsonFile(FILE_PATH, data, message);
}