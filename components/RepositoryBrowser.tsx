import Link from "next/link";
import { repositoryHref, type TreeNode } from "@/lib/tree";

export function RepositoryBreadcrumbs({ path }: { path: string[] }) {
  return (
    <nav aria-label="Repository path">
      <ol className="flex flex-wrap items-baseline gap-x-2 gap-y-1 break-all text-sm text-neutral-400">
        <li>
          <Link href="/" className="font-medium text-neutral-300 hover:text-white hover:underline">
            {process.env.GITHUB_REPO}
          </Link>
        </li>
        {path.map((part, index) => {
          const href = repositoryHref(path.slice(0, index + 1).join("/"));

          return (
            <li key={href} className="min-w-0">
              <span aria-hidden="true" className="mr-2 text-neutral-500">/</span>
              {index === path.length - 1 ? (
                <span aria-current="page" className="text-neutral-200">{part}</span>
              ) : (
                <Link href={href} className="hover:text-white hover:underline">{part}</Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default function RepositoryBrowser({
  entries,
  path = [],
}: {
  entries: TreeNode[];
  path?: string[];
}) {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-8 sm:py-12 lg:px-12">
      <header className="mb-7">
        {path.length > 0 && <RepositoryBreadcrumbs path={path} />}
        <h1 className="mt-3 mb-0 break-all text-3xl font-semibold tracking-tight text-neutral-100 sm:text-4xl">
          {path.at(-1) ?? process.env.GITHUB_REPO}
        </h1>
      </header>

      <div className="overflow-hidden rounded-xl border border-neutral-700/80 bg-[#1e1e1e]">
        <div aria-hidden="true" className="grid grid-cols-[minmax(0,1fr)_5.5rem_0.75rem] items-center gap-3 border-b border-neutral-700/80 bg-neutral-800 px-4 py-2.5 text-xs font-medium text-neutral-400 sm:grid-cols-[minmax(0,1fr)_7rem_0.75rem] sm:px-5">
          <span>Name</span>
          <span>Type</span>
        </div>
        {entries.length === 0 ? (
          <p className="px-5 py-8 text-sm text-neutral-400">No folders or Markdown files here.</p>
        ) : (
          <ul aria-label="Folder contents" className="divide-y divide-neutral-700/60">
            {entries.map((entry) => (
              <li key={entry.path}>
                <Link
                  href={repositoryHref(entry.path)}
                  className="group grid grid-cols-[minmax(0,1fr)_5.5rem_0.75rem] items-center gap-3 px-4 py-3 text-sm transition-colors hover:bg-white/[0.065] focus-visible:bg-white/[0.065] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-neutral-400 sm:grid-cols-[minmax(0,1fr)_7rem_0.75rem] sm:px-5"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span aria-hidden="true" className={`repository-icon repository-icon--${entry.type}`} />
                    <span className="min-w-0 font-medium break-words text-neutral-100">{entry.name}</span>
                  </span>
                  <span className="text-xs text-neutral-400 sm:text-sm">
                    {entry.type === "folder" ? "Directory" : "Markdown"}
                  </span>
                  <span aria-hidden="true" className="size-1.5 rotate-45 justify-self-center border-t border-r border-neutral-500 group-hover:border-neutral-200" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
