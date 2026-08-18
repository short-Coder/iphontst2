export type FileType = "file" | "folder";

export type SupportedFileExtension = ".html" | ".css" | ".js";

export type ProjectFile = {
  id: string;
  name: string;
  type: FileType;
  parentId: string | null;
  content?: string;
};

export type Project = {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  files: ProjectFile[];
};
