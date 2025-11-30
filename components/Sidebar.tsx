import { listMarkdownFiles } from "@/lib/github";
import { buildTree } from "@/lib/tree";
import FileTree from "./FileTree";

export default async function Sidebar() {
  const files = await listMarkdownFiles();
  const tree = buildTree(files);

  return (
    <aside className="w-64 h-full border-l border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-black overflow-y-auto flex-shrink-0">
      <div className="p-4">
        <h3 className="font-bold text-gray-900 dark:text-white mb-4 px-2">
          Explorer
        </h3>
        <FileTree tree={tree} />
      </div>
    </aside>
  );
}
