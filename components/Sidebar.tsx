import Link from "next/link";
import { getRepositoryTree } from "@/lib/github";
import FileTree from "./FileTree";

export default async function Sidebar() {
  const tree = await getRepositoryTree();

  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 overflow-y-auto border-l border-neutral-700/60 bg-neutral-900 lg:block">
      <nav aria-label="Explorer" className="p-4">
        <Link href="/" className="mb-3 block rounded px-2 py-1 text-sm font-semibold text-neutral-200 hover:text-white">
          Explorer
        </Link>
        <FileTree tree={tree} />
      </nav>
    </aside>
  );
}
