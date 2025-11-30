import { notFound } from "next/navigation";
import { getPost } from "@/lib/github";
import Markdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeHighlight from "rehype-highlight";

import "katex/dist/katex.min.css"; // import KaTeX styles
import "highlight.js/styles/github-dark.css"; // choose any highlight.js theme


type Props = {
  params: { slug: string };
};

export default async function PostPage({ params }: Props) {
  const { slug } = await params; 
  const post = await getPost(slug);
  if (!post) notFound();

  return (
    <main className="min-h-screen max-w-3xl mx-auto p-8">
      <article className="prose max-w-none">
        <Markdown
          // parse $...$ and $$...$$ as math
          remarkPlugins={[remarkMath]}
          // render parsed math nodes with KaTeX
          rehypePlugins={[rehypeKatex, rehypeHighlight]}
          // optional: if you are using Tailwind Typography
          // className="prose max-w-none"
        >{post.content}</Markdown>
      </article>
    </main>
  );
}
