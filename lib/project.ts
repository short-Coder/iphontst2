import type { Project, ProjectFile } from "@/types/project";

function createId(): string {
  return crypto.randomUUID();
}

export function createInitialFiles(): ProjectFile[] {
  return [
    {
      id: createId(),
      name: "index.html",
      type: "file",
      parentId: null,
      content: `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My Website</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <h1>Hello World!</h1>

  <script src="script.js"></script>
</body>
</html>`,
    },
    {
      id: createId(),
      name: "style.css",
      type: "file",
      parentId: null,
      content: `body {
  font-family: sans-serif;
  padding: 2rem;
}`,
    },
    {
      id: createId(),
      name: "script.js",
      type: "file",
      parentId: null,
      content: `console.log("Hello World!");`,
    },
  ];
}

export function createProject(name: string): Project {
  const now = Date.now();

  return {
    id: createId(),
    name,
    createdAt: now,
    updatedAt: now,
    files: createInitialFiles(),
  };
}
