const GITHUB_OWNER = process.env.GITHUB_OWNER!;
const GITHUB_REPO = process.env.GITHUB_REPO!;
const GITHUB_BRANCH = process.env.GITHUB_BRANCH ?? "main";
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;

// const REVALIDATION_INTERVAL = 86400; // 24 hours
const REVALIDATION_INTERVAL = 60; // 1 minute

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

export async function listMarkdownFiles(): Promise<MarkdownFileSummary[]> {
  // Get the full tree of the branch, then filter .md files
  const data = await githubApiJson(
    `/repos/${GITHUB_OWNER}/${GITHUB_REPO}/git/trees/${GITHUB_BRANCH}?recursive=1`
  );

  const tree = data.tree as { path: string; type: string }[];

  const mdFiles = tree.filter(
    (item) => item.type === "blob" && item.path.endsWith(".md")
  );

  // Map file path to slug and human readable title
  const files: MarkdownFileSummary[] = mdFiles.map((item) => {
    const filename = item.path.split("/").pop()!;
    const slug = filename.replace(/\.md$/, "");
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

  return files;
}

export async function getMarkdown(path: string): Promise<MarkdownFile | null> {
  const markdownFiles = await listMarkdownFiles();
  const meta = markdownFiles.find((p) => p.path === path);
  if (!meta) return null;

  // Fetch raw markdown content from GitHub
  const res = await fetch(
    `https://raw.githubusercontent.com/${GITHUB_OWNER}/${GITHUB_REPO}/${GITHUB_BRANCH}/${meta.path}`,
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