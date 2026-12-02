// src/lib/upload.ts
import "server-only";

const TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};
const MAX = 4 * 1024 * 1024;

// ফাংশনের সিগনেচার
export async function uploadImageToGithub(file: File, folder = "projects"): Promise<string> {
  const { GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO, GITHUB_BRANCH = "main" } = process.env;
  if (!GITHUB_TOKEN || !GITHUB_OWNER || !GITHUB_REPO) throw new Error("GitHub env variables not set");

  const ext = TYPES[file.type];
  if (!ext) throw new Error("Only PNG, JPG & WEBP files are allowed");
  if (file.size > MAX) throw new Error("File size must be less than 4MB");

  const base = file.name
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "image";
  const name = `${base}-${Date.now().toString(36)}.${ext}`;
  const path = `public/${folder}/${name}`;

  const res = await fetch(
    `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${path}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${GITHUB_TOKEN}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: `chore(projects): upload ${name}`,
        branch: GITHUB_BRANCH,
        content: Buffer.from(await file.arrayBuffer()).toString("base64"),
      }),
    }
  );
  if (!res.ok) throw new Error(`Upload failed: (${res.status})`);

  return `https://raw.githubusercontent.com/${GITHUB_OWNER}/${GITHUB_REPO}/${GITHUB_BRANCH}/${path}`;
}
