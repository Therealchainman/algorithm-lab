import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import remarkMath from "remark-math";
import remarkBreaks from "remark-breaks";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import rehypeHighlight from "rehype-highlight";
import CopyablePre from "@/components/CopyablePre";
import RepositoryBrowser, { RepositoryBreadcrumbs } from "@/components/RepositoryBrowser";
import { getMarkdown, getRepositoryTree } from "@/lib/github";
import { findTreeNode } from "@/lib/tree";

import "katex/dist/katex.min.css";
import "highlight.js/styles/github-dark.css";

export default async function RepositoryPage({ params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const node = findTreeNode(await getRepositoryTree(), path);
  if (!node) notFound();
  if (node.type === "folder") {
    return <RepositoryBrowser entries={node.children} path={path} />;
  }

  const markdown = await getMarkdown(node.path);
  if (!markdown) notFound();

  return (
    <main className="min-h-screen w-full px-4 md:px-8 py-8">
      <div className="mb-6">
        <RepositoryBreadcrumbs path={path} />
      </div>
      <article className="prose max-w-none w-full">
        <Markdown
          // GFM (tables, strikethrough, task lists) + $...$ / $$...$$ math
          remarkPlugins={[remarkGfm, remarkMath, remarkBreaks]}
          // render parsed math nodes with KaTeX
          rehypePlugins={[rehypeKatex, rehypeHighlight]}
          components={{
            pre: CopyablePre,
          }}
          // optional: if you are using Tailwind Typography
          // className="prose max-w-none"
        >{markdown.content}</Markdown>
      </article>
    </main>
  );
}
