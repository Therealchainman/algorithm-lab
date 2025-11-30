export type TreeNode = {
  name: string;
  path?: string;
  title?: string;
  children: TreeNode[];
  type: 'file' | 'folder';
};

export function buildTree(files: { path: string; title: string }[]): TreeNode[] {
  const root: TreeNode[] = [];

  files.forEach((file) => {
    // Remove leading slash if present for splitting
    const parts = file.path.split('/');
    let currentLevel = root;

    parts.forEach((part, index) => {
      const isFile = index === parts.length - 1;
      let existingNode = currentLevel.find(
        (n) => n.name === part && n.type === (isFile ? 'file' : 'folder')
      );

      if (!existingNode) {
        const newNode: TreeNode = {
          name: part,
          type: isFile ? 'file' : 'folder',
          path: isFile ? file.path : undefined,
          title: isFile ? file.title : undefined,
          children: [],
        };
        currentLevel.push(newNode);
        existingNode = newNode;
      }
      currentLevel = existingNode.children;
    });
  });

  //, Sort: Folders first then files. Alphabetical within groups.
  const sortNodes = (nodes: TreeNode[]) => {
    nodes.sort((a, b) => {
      if (a.type === b.type) return a.name.localeCompare(b.name);
      return a.type === 'folder' ? -1 : 1;
    });
    nodes.forEach((node) => sortNodes(node.children));
  };
  sortNodes(root);

  return root;
}
