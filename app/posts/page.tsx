import Link from "next/link";
import { listPosts } from "@/lib/github";

export default async function PostsPage() {
  const posts = await listPosts();

  return (
    <main className="min-h-screen max-w-3xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-4">Algorithms and Notes</h1>
      <p className="text-gray-500 mb-6">
        All markdown files from {process.env.GITHUB_REPO}.
      </p>

      <ul className="space-y-3">
        {posts.map((post) => (
          <li key={post.slug} className="border rounded p-3 hover:bg-gray-50">
            <Link href={`/posts/${post.slug}`} className="font-semibold">
              {post.title}
            </Link>
            <div className="text-xs text-gray-400 mt-1">
              {post.path}
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
