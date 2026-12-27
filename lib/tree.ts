type FolderNode = {
  type: "folder";
  name: string;
  path: string;
  children: TreeNode[];
};

type FileNode = {
  type: "file";
  name: string;
  path: string;
  title: string;
};

export type TreeNode = FolderNode | FileNode;

export function buildTree(
  files: { path: string; title: string }[],
  directories: string[],
): TreeNode[] {
  const root: TreeNode[] = [];
  const folders = new Map<string, TreeNode[]>([["", root]]);

  function getFolder(path: string): TreeNode[] {
    const existing = folders.get(path);
    if (existing) return existing;

    const separator = path.lastIndexOf("/");
    const parent = getFolder(path.slice(0, Math.max(separator, 0)));
    const children: TreeNode[] = [];
    parent.push({ type: "folder", name: path.slice(separator + 1), path, children });
    folders.set(path, children);
    return children;
  }

  for (const directory of directories) getFolder(directory);

  for (const file of files) {
    const separator = file.path.lastIndexOf("/");
    const parent = getFolder(file.path.slice(0, Math.max(separator, 0)));
    parent.push({ type: "file", name: file.path.slice(separator + 1), ...file });
  }

  for (const children of folders.values()) {
    children.sort((a, b) => {
      if (a.type === b.type) return a.name.localeCompare(b.name);
      return a.type === "folder" ? -1 : 1;
    });
  }

  return root;
}

export function findTreeNode(tree: TreeNode[], path: string[]): TreeNode | undefined {
  let children = tree;
  let node: TreeNode | undefined;

  for (const segment of path) {
    node = children.find((entry) => entry.name === segment);
    children = node?.type === "folder" ? node.children : [];
  }

  return node;
}

export function repositoryHref(path: string): string {
  return `/${path.split("/").map(encodeURIComponent).join("/")}`;
}
