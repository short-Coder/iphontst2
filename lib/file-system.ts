import type { ProjectFile } from "@/types/project";

function createId(): string {
  return crypto.randomUUID();
}

/**
 * 指定した親フォルダの直下にあるファイル・フォルダを取得する
 */
export function getChildren(
  files: ProjectFile[],
  parentId: string | null
): ProjectFile[] {
  return files.filter((file) => file.parentId === parentId);
}

/**
 * IDからファイル・フォルダを取得する
 */
export function findFile(
  files: ProjectFile[],
  id: string
): ProjectFile | undefined {
  return files.find((file) => file.id === id);
}

/**
 * 同じフォルダ内に同名のファイル・フォルダが存在するか確認する
 */
export function hasDuplicateName(
  files: ProjectFile[],
  name: string,
  parentId: string | null,
  excludeId?: string
): boolean {
  return files.some(
    (file) =>
      file.parentId === parentId &&
      file.name === name &&
      file.id !== excludeId
  );
}

/**
 * ファイルを作成する
 */
export function createFile(
  files: ProjectFile[],
  name: string,
  parentId: string | null,
  content = ""
): ProjectFile[] {
  if (hasDuplicateName(files, name, parentId)) {
    throw new Error(`同じ名前のファイルまたはフォルダが存在します: ${name}`);
  }

  const newFile: ProjectFile = {
    id: createId(),
    name,
    type: "file",
    parentId,
    content,
  };

  return [...files, newFile];
}

/**
 * フォルダを作成する
 */
export function createFolder(
  files: ProjectFile[],
  name: string,
  parentId: string | null
): ProjectFile[] {
  if (hasDuplicateName(files, name, parentId)) {
    throw new Error(`同じ名前のファイルまたはフォルダが存在します: ${name}`);
  }

  const newFolder: ProjectFile = {
    id: createId(),
    name,
    type: "folder",
    parentId,
  };

  return [...files, newFolder];
}

/**
 * 指定したファイル・フォルダと、その中のすべての子要素を削除する
 */
export function deleteFile(
  files: ProjectFile[],
  id: string
): ProjectFile[] {
  const target = findFile(files, id);

  if (!target) {
    return files;
  }

  const idsToDelete = new Set<string>();

  function collectIds(parentId: string): void {
    idsToDelete.add(parentId);

    const children = files.filter(
      (file) => file.parentId === parentId
    );

    for (const child of children) {
      collectIds(child.id);
    }
  }

  collectIds(id);

  return files.filter((file) => !idsToDelete.has(file.id));
}

/**
 * ファイル・フォルダの名前を変更する
 */
export function renameFile(
  files: ProjectFile[],
  id: string,
  newName: string
): ProjectFile[] {
  const target = findFile(files, id);

  if (!target) {
    throw new Error("ファイルまたはフォルダが見つかりません");
  }

  if (hasDuplicateName(
    files,
    newName,
    target.parentId,
    id
  )) {
    throw new Error(`同じ名前のファイルまたはフォルダが存在します: ${newName}`);
  }

  return files.map((file) =>
    file.id === id
      ? {
          ...file,
          name: newName,
        }
      : file
  );
}

/**
 * ファイルの内容を更新する
 */
export function updateFileContent(
  files: ProjectFile[],
  id: string,
  content: string
): ProjectFile[] {
  return files.map((file) =>
    file.id === id && file.type === "file"
      ? {
          ...file,
          content,
        }
      : file
  );
}

/**
 * 仮想パス(例: "style.css", "./css/style.css")からファイルを検索する
 * index.html内の href/src の解決に使用する
 */
export function findFileByPath(
  files: ProjectFile[],
  path: string
): ProjectFile | undefined {
  const parts = path
    .replace(/^\.?\//, "")
    .split("/")
    .filter(Boolean);

  let parentId: string | null = null;
  let current: ProjectFile | undefined;

  for (const part of parts) {
    current = files.find(
      (file) => file.parentId === parentId && file.name === part
    );

    if (!current) {
      return undefined;
    }

    parentId = current.id;
  }

  return current;
}

/**
 * ファイル・フォルダの仮想パスを取得する
 *
 * 例:
 * css フォルダ
 * └── style.css
 *
 * → /css/style.css
 */
export function getFilePath(
  files: ProjectFile[],
  id: string
): string {
  const target = findFile(files, id);

  if (!target) {
    throw new Error("ファイルまたはフォルダが見つかりません");
  }

  const parts: string[] = [];
  let current: ProjectFile | undefined = target;

  while (current) {
    parts.unshift(current.name);

    if (current.parentId === null) {
      break;
    }

    current = findFile(files, current.parentId);

    if (!current) {
      throw new Error("親フォルダが見つかりません");
    }
  }

  return `/${parts.join("/")}`;
}
