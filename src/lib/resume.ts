// src/lib/resume.ts
import "server-only";

const MAX = 4 * 1024 * 1024;

const cfg = () => {
  const { GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO, GITHUB_BRANCH = "main" } = process.env;
  if (!GITHUB_TOKEN || !GITHUB_OWNER || !GITHUB_REPO) throw new Error("GitHub env সেট করা নেই");
  return { token: GITHUB_TOKEN, owner: GITHUB_OWNER, repo: GITHUB_REPO, branch: GITHUB_BRANCH };
};

const url = (c: ReturnType<typeof cfg>, path: string) =>
  `https://api.github.com/repos/${c.owner}/${c.repo}/contents/${path}`;

export async function uploadResumePdf(file: File): Promise<string> {
  const c = cfg();
  if (file.type !== "application/pdf") throw new Error("শুধু PDF ফাইল চলবে");
  if (file.size > MAX) throw new Error("PDF সর্বোচ্চ ৪ MB হতে পারবে");

  const path = `public/resume/resume-${Date.now().toString(36)}.pdf`;
  const res = await fetch(url(c, path), {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${c.token}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message: "chore(home): upload resume",
      branch: c.branch,
      content: Buffer.from(await file.arrayBuffer()).toString("base64"),
    }),
  });
  if (!res.ok) throw new Error(`আপলোড ব্যর্থ (${res.status})`);
  return path;
}

// পুরনো CV মুছে ফেলে (শুধু public/resume/ ফোল্ডারের ফাইল)
export async function deleteResumeFile(path: string) {
  if (!path.startsWith("public/resume/")) return;
  const c = cfg();
  const headers = { Authorization: `Bearer ${c.token}`, Accept: "application/vnd.github+json" };
  const meta = await fetch(`${url(c, path)}?ref=${c.branch}`, { headers, cache: "no-store" });
  if (!meta.ok) return;
  const { sha } = await meta.json();
  await fetch(url(c, path), {
    method: "DELETE",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ message: "chore(home): remove old resume", branch: c.branch, sha }),
  });
}

// PDF-এর raw বাইট আনে (প্রাইভেট রিপোতেও চলে)
export async function fetchResumeFile(path: string) {
  const c = cfg();
  return fetch(`${url(c, path)}?ref=${c.branch}`, {
    headers: { Authorization: `Bearer ${c.token}`, Accept: "application/vnd.github.raw+json" },
    cache: "no-store",
  });
};

