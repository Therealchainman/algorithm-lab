import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import remarkMath from "remark-math";
import remarkBreaks from "remark-breaks";
import rehypeKatex from "rehype-katex";
import rehypeHighlight from "rehype-highlight";
import CopyablePre from "@/components/CopyablePre";

import "katex/dist/katex.min.css"; // import KaTeX styles
import "highlight.js/styles/github-dark.css"; // choose any highlight.js theme
import { getMarkdown } from "@/lib/github";


type Props = {
  params: { path: string[] };
};

export default async function MarkdownPage({ params }: Props) {
  const { path } = await params; 
  const markdown = await getMarkdown(path.join("/"));
  if (!markdown) notFound();

  return (
    <main className="min-h-screen w-full px-4 md:px-8 py-8">
      <article className="prose max-w-none w-full">
        <Markdown
          // parse $...$ and $$...$$ as math
          remarkPlugins={[remarkMath, remarkBreaks]}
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
