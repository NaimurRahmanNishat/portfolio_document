// src/lib/hero.ts
import "server-only";
import { connection } from "next/server";
import { defaultHero, heroSchema, type HeroData } from "./hero-schema";

const FILE_PATH = "content/pages/hero.json";

const cfg = () => {
  const { GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO, GITHUB_BRANCH = "main" } = process.env;
  if (!GITHUB_TOKEN || !GITHUB_OWNER || !GITHUB_REPO) return null;
  return { token: GITHUB_TOKEN, owner: GITHUB_OWNER, repo: GITHUB_REPO, branch: GITHUB_BRANCH };
};

async function readRemote() {
  const c = cfg();
  if (!c) return null;
  const res = await fetch(
    `https://api.github.com/repos/${c.owner}/${c.repo}/contents/${FILE_PATH}?ref=${c.branch}`,
    {
      headers: { Authorization: `Bearer ${c.token}`, Accept: "application/vnd.github+json" },
      cache: "no-store",
    }
  );
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GitHub read failed: ${res.status}`);
  const json = await res.json();
  const text = Buffer.from(json.content, "base64").toString("utf-8");
  return { data: JSON.parse(text), sha: json.sha as string };
}

export async function getHero(): Promise<HeroData> {
  await connection();
  try {
    const remote = await readRemote();
    if (remote) {
      const raw = remote.data;
      const parsed = heroSchema.safeParse({
        ...raw,
        socials: { github: "", facebook: "", linkedin: "", twitter: "", instagram: "", ...(raw?.socials ?? {}) },
        resumePath: raw?.resumePath ?? "",
      });
      if (parsed.success) return parsed.data;
    }
  } catch (e) {
    console.error(e);
  }
  return defaultHero;
}

export async function saveHero(data: HeroData, message = "chore(home): update hero") {
  const c = cfg();
  if (!c) throw new Error("GitHub env variables not set");
  const remote = await readRemote();
  const res = await fetch(
    `https://api.github.com/repos/${c.owner}/${c.repo}/contents/${FILE_PATH}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${c.token}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message,
        branch: c.branch,
        sha: remote?.sha,
        content: Buffer.from(JSON.stringify(data, null, 2)).toString("base64"),
      }),
    }
  );
  if (!res.ok) throw new Error(`GitHub save failed: ${res.status} ${await res.text()}`);
}
