// src/lib/github-json.ts
import "server-only";

const cfg = () => {
  const { GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO, GITHUB_BRANCH = "main" } = process.env;
  if (!GITHUB_TOKEN || !GITHUB_OWNER || !GITHUB_REPO) return null;
  return { token: GITHUB_TOKEN, owner: GITHUB_OWNER, repo: GITHUB_REPO, branch: GITHUB_BRANCH };
};

const endpoint = (c: NonNullable<ReturnType<typeof cfg>>, path: string) =>
  `https://api.github.com/repos/${c.owner}/${c.repo}/contents/${path}`;

export async function readJsonFile(path: string) {
  const c = cfg();
  if (!c) return null;
  const res = await fetch(`${endpoint(c, path)}?ref=${c.branch}`, {
    headers: { Authorization: `Bearer ${c.token}`, Accept: "application/vnd.github+json" },
    cache: "no-store",
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GitHub read failed: ${res.status}`);
  const json = await res.json();
  const text = Buffer.from(json.content, "base64").toString("utf-8");
  return { data: JSON.parse(text) as unknown, sha: json.sha as string };
}

export async function writeJsonFile(path: string, data: unknown, message: string) {
  const c = cfg();
  if (!c) throw new Error("GitHub env variables not set");
  const remote = await readJsonFile(path);
  const res = await fetch(endpoint(c, path), {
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
  });
  if (!res.ok) throw new Error(`GitHub save failed: ${res.status} ${await res.text()}`);
};
