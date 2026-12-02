// src/lib/projects.ts
import "server-only";
import { connection } from "next/server";
import fallback from "./project.json";
import type { ProjectInput } from "./project-schema";

export type Item = ProjectInput["description"]["features"][number];
export type Project = ProjectInput & { slug: string };

const FILE_PATH = "content/projects/projects.json";

export const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const withSlugs = (list: Partial<Project>[]): Project[] => {
  const used = new Set<string>();
  return list.map((p) => {
    let slug = p.slug || slugify(p.title ?? "project");
    if (used.has(slug)) slug = `${slug}-${used.size}`;
    used.add(slug);
    return { ...(p as Project), slug };
  });
};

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
  return { projects: withSlugs(JSON.parse(text)), sha: json.sha as string };
}

export async function getProjects(): Promise<Project[]> {
  await connection();
  try {
    const remote = await readRemote();
    if (remote) return remote.projects;
  } catch (e) {
    console.error(e);
  }
  return withSlugs(fallback as unknown as Partial<Project>[]);
}

export async function getProject(slug: string) {
  return (await getProjects()).find((p) => p.slug === slug) ?? null;
}

async function saveAll(projects: Project[], message: string) {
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
        content: Buffer.from(JSON.stringify(projects, null, 2)).toString("base64"),
      }),
    }
  );
  if (!res.ok) throw new Error(`GitHub save failed: ${res.status} ${await res.text()}`);
}

export async function createProject(data: Omit<Project, "slug">) {
  const list = await getProjects();
  let slug = slugify(data.title);
  if (list.some((p) => p.slug === slug)) slug = `${slug}-${Date.now().toString(36)}`;
  await saveAll([{ ...data, slug }, ...list], `feat(projects): add ${data.title}`);
}

export async function updateProject(slug: string, data: Omit<Project, "slug">) {
  const list = await getProjects();
  if (!list.some((p) => p.slug === slug)) throw new Error("Project not found");
  await saveAll(
    list.map((p) => (p.slug === slug ? { ...data, slug } : p)),
    `chore(projects): update ${data.title}`
  );
}

export async function deleteProject(slug: string) {
  const list = await getProjects();
  await saveAll(list.filter((p) => p.slug !== slug), `chore(projects): delete ${slug}`);
}
