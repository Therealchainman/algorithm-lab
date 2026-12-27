import { cache } from "react";
import { buildTree, repositoryHref } from "./tree";

const GITHUB_OWNER = process.env.GITHUB_OWNER!;
const GITHUB_REPO = process.env.GITHUB_REPO!;
const GITHUB_BRANCH = process.env.GITHUB_BRANCH ?? "main";
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;

// const REVALIDATION_INTERVAL = 86400; // 24 hours
const REVALIDATION_INTERVAL = 60; // 1 minute
const MARKDOWN_EXTENSION = /\.(md|markdown)$/i;

if (!GITHUB_OWNER || !GITHUB_REPO) {
  throw new Error("GITHUB_OWNER and GITHUB_REPO must be set in .env.local");
}

// Might remove the slug
export type MarkdownFileSummary = {
  slug: string;
  title: string;
  path: string;
};

export type MarkdownFile = MarkdownFileSummary & {
  content: string;
};

async function githubApiJson(path: string) {
  const res = await fetch(`https://api.github.com${path}`, {
    headers: {
      ...(GITHUB_TOKEN ? { Authorization: `Bearer ${GITHUB_TOKEN}` } : {}),
      "User-Agent": "algorithm-lab",
      Accept: "application/vnd.github+json",
    },
    // simple caching so you do not hammer GitHub on every request
    next: { revalidate: REVALIDATION_INTERVAL },
  });

  if (!res.ok) {
    console.error("GitHub API error", res.status, await res.text());
    throw new Error(`GitHub API error ${res.status}`);
  }

  return res.json();
}

const getRepositoryContents = cache(async () => {
  const data = await githubApiJson(
    `/repos/${GITHUB_OWNER}/${GITHUB_REPO}/git/trees/${GITHUB_BRANCH}?recursive=1`
  );

  const tree = data.tree as { path: string; type: string }[];
  const directories = tree.filter((item) => item.type === "tree").map((item) => item.path);

  const mdFiles = tree.filter(
    (item) => item.type === "blob" && MARKDOWN_EXTENSION.test(item.path)
  );

  // Map file path to slug and human readable title
  const files: MarkdownFileSummary[] = mdFiles.map((item) => {
    const filename = item.path.split("/").pop()!;
    const slug = filename.replace(MARKDOWN_EXTENSION, "");
    const title = slug
      .replace(/-/g, " ")
      .replace(/_/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase()); // "two-sum" → "Two Sum"

    return {
      slug,
      title,
      path: item.path,
    };
  });

  return { directories, files };
});

export async function listMarkdownFiles(): Promise<MarkdownFileSummary[]> {
  const { files } = await getRepositoryContents();
  return files;
}

export const getRepositoryTree = cache(async () => {
  const { directories, files } = await getRepositoryContents();
  return buildTree(files, directories);
});

export async function getMarkdown(path: string): Promise<MarkdownFile | null> {
  const markdownFiles = await listMarkdownFiles();
  const meta = markdownFiles.find((p) => p.path === path);
  if (!meta) return null;

  // Fetch raw markdown content from GitHub
  const res = await fetch(
    `https://raw.githubusercontent.com/${GITHUB_OWNER}/${GITHUB_REPO}/${GITHUB_BRANCH}${repositoryHref(meta.path)}`,
    {
      headers: {
        ...(GITHUB_TOKEN ? { Authorization: `Bearer ${GITHUB_TOKEN}` } : {}),
      },
      next: { revalidate: REVALIDATION_INTERVAL },
    }
  );

  if (!res.ok) {
    console.error("Error fetching markdown", res.status, await res.text());
    throw new Error("Could not fetch markdown file");
  }

  const content = await res.text();

  console.log("getMarkdown: ", JSON.stringify({ meta, content }, null, 2));

  return { ...meta, content };
}
