import PostsPage from "./posts/page";

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center p-8">
      <PostsPage />
    </main>
  );
}