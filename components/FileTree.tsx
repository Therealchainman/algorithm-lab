"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { repositoryHref, type TreeNode } from "@/lib/tree";

function FileNode({
  node,
  depth,
  pathname,
  expandedFolders,
  toggleFolder,
}: {
  node: TreeNode;
  depth: number;
  pathname: string;
  expandedFolders: Set<string>;
  toggleFolder: (path: string) => void;
}) {
  const href = repositoryHref(node.path);
  const isCurrent = pathname === href;
  const paddingLeft = depth * 12 + 8;
  const rowColor = isCurrent ? "bg-neutral-800 font-medium text-white" : "text-neutral-300 hover:bg-white/5";

  if (node.type === "folder") {
    const isExpanded = expandedFolders.has(node.path);

    return (
      <li>
        <button
          type="button"
          aria-expanded={isExpanded}
          onClick={() => toggleFolder(node.path)}
          className={`flex w-full cursor-pointer items-center gap-2 rounded py-1.5 pr-2 text-left text-sm ${rowColor}`}
          style={{ paddingLeft }}
        >
          <span aria-hidden="true" className={`size-1.5 shrink-0 border-t border-r border-neutral-400 ${isExpanded ? "-translate-y-0.5 rotate-[135deg]" : "rotate-45"}`} />
          <span className="min-w-0 break-words">{node.name}</span>
        </button>
        {isExpanded && (
          <ul>
            {node.children.map((child) => (
              <FileNode
                key={child.path}
                node={child}
                depth={depth + 1}
                pathname={pathname}
                expandedFolders={expandedFolders}
                toggleFolder={toggleFolder}
              />
            ))}
          </ul>
        )}
      </li>
    );
  }

  return (
    <li>
      <Link
        href={href}
        aria-current={isCurrent ? "page" : undefined}
        className={`block rounded py-1.5 pr-2 text-sm break-words ${rowColor}`}
        style={{ paddingLeft: paddingLeft + 14 }}
      >
        {node.title || node.name}
      </Link>
    </li>
  );
}

function activeFolders(tree: TreeNode[], pathname: string): string[] {
  for (const node of tree) {
    if (node.type !== "folder") continue;
    const href = repositoryHref(node.path);
    if (pathname === href || pathname.startsWith(`${href}/`)) {
      return [node.path, ...activeFolders(node.children, pathname)];
    }
  }
  return [];
}

export default function FileTree({ tree }: { tree: TreeNode[] }) {
  const pathname = usePathname();
  const [navigation, setNavigation] = useState(() => ({
    pathname,
    expandedFolders: new Set(activeFolders(tree, pathname)),
  }));

  if (navigation.pathname !== pathname) {
    setNavigation({
      pathname,
      expandedFolders: new Set([...navigation.expandedFolders, ...activeFolders(tree, pathname)]),
    });
  }

  function toggleFolder(path: string) {
    setNavigation((previous) => {
      const expandedFolders = new Set(previous.expandedFolders);
      if (expandedFolders.has(path)) expandedFolders.delete(path);
      else expandedFolders.add(path);
      return { ...previous, expandedFolders };
    });
  }

  return (
    <ul>
      {tree.map((node) => (
        <FileNode
          key={node.path}
          node={node}
          depth={0}
          pathname={pathname}
          expandedFolders={navigation.expandedFolders}
          toggleFolder={toggleFolder}
        />
      ))}
    </ul>
  );
}
