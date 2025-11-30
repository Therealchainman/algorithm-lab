"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { TreeNode } from "@/lib/tree";

const ChevronRight = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

const ChevronDown = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

const FileNode = ({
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
}) => {
  const isFolder = node.type === "folder";
  // Construct a unique ID for the folder based on its name and depth/parentage if needed.
  // For simplicity here we use name, but in a real app we might want full path for folders too.
  // Since we don't store folder paths, we can just use the node name or pass down a parent path.
  // Let's assume node names are unique enough for this UI state or we'd need to reconstruct folder path.
  // To be safe, let's just use the node object reference or name for now.
  const folderId = node.name + depth; 
  
  const isExpanded = expandedFolders.has(folderId);
  
  // Check if active. 
  // Note: pathname usually starts with /, node.path might not.
  const isActiveFile = node.type === "file" && pathname === `/${node.path}`;

  if (isFolder) {
    return (
      <li>
        <div
          className="flex items-center cursor-pointer py-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded select-none"
          style={{ paddingLeft: `${depth * 12 + 8}px` }}
          onClick={() => toggleFolder(folderId)}
        >
          <span className="text-gray-400 mr-1">
            {isExpanded ? <ChevronDown /> : <ChevronRight />}
          </span>
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {node.name}
          </span>
        </div>
        {isExpanded && (
          <ul className="space-y-0.5">
            {node.children.map((child) => (
              <FileNode
                key={child.name}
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
        href={`/${node.path}`}
        className={`block py-1 pr-4 text-sm transition-colors rounded ${
          isActiveFile
            ? "text-purple-600 dark:text-purple-400 font-bold bg-purple-50 dark:bg-purple-900/20"
            : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
        }`}
        style={{ paddingLeft: `${depth * 12 + 24}px` }}
      >
        {node.title || node.name}
      </Link>
    </li>
  );
};

export default function FileTree({ tree }: { tree: TreeNode[] }) {
  const pathname = usePathname();
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());

  // Helper to find path to active file and expand parents
  useEffect(() => {
    const newExpanded = new Set<string>();
    
    const findAndExpand = (nodes: TreeNode[], currentDepth: number): boolean => {
      let found = false;
      for (const node of nodes) {
        if (node.type === "file") {
          if (pathname === `/${node.path}`) {
            found = true;
          }
        } else {
          const childFound = findAndExpand(node.children, currentDepth + 1);
          if (childFound) {
            newExpanded.add(node.name + currentDepth);
            found = true;
          }
        }
      }
      return found;
    };

    findAndExpand(tree, 0);
    setExpandedFolders((prev) => {
      const next = new Set(prev);
      newExpanded.forEach(id => next.add(id));
      return next;
    });
  }, [pathname, tree]);

  const toggleFolder = (id: string) => {
    setExpandedFolders((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <ul className="space-y-0.5">
      {tree.map((node) => (
        <FileNode
          key={node.name}
          node={node}
          depth={0}
          pathname={pathname}
          expandedFolders={expandedFolders}
          toggleFolder={toggleFolder}
        />
      ))}
    </ul>
  );
}
