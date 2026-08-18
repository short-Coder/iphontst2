"use client";

import type { ProjectFile } from "@/types/project";
import FileTree from "@/components/FileTree/FileTree";
import { findFile } from "@/lib/file-system";

type FilesPaneProps = {
  files: ProjectFile[];
  selectedFileId: string | null;
  activeFolderId: string | null;
  onSelectFile: (file: ProjectFile) => void;
  onSelectFolder: (folder: ProjectFile) => void;
  onRequestRename: (item: ProjectFile) => void;
  onRequestDelete: (item: ProjectFile) => void;
  onRequestCreateFile: () => void;
  onRequestCreateFolder: () => void;
};

export default function FilesPane({
  files,
  selectedFileId,
  activeFolderId,
  onSelectFile,
  onSelectFolder,
  onRequestRename,
  onRequestDelete,
  onRequestCreateFile,
  onRequestCreateFolder,
}: FilesPaneProps) {
  const activeFolder = activeFolderId
    ? findFile(files, activeFolderId)
    : undefined;

  return (
    <div className="flex h-full flex-col border-r border-white/10 bg-zinc-950">
      <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-3 py-2">
        <span className="truncate text-xs text-zinc-500">
          作成先: {activeFolder ? activeFolder.name : "ルート"}
        </span>
        <div className="flex shrink-0 gap-1">
          <button
            type="button"
            onClick={onRequestCreateFile}
            className="flex h-8 items-center gap-1 rounded-md px-2 text-xs text-zinc-300 hover:bg-white/10"
            title="新規ファイル"
          >
            📄＋
          </button>
          <button
            type="button"
            onClick={onRequestCreateFolder}
            className="flex h-8 items-center gap-1 rounded-md px-2 text-xs text-zinc-300 hover:bg-white/10"
            title="新規フォルダ"
          >
            📁＋
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-1">
        <FileTree
          files={files}
          selectedFileId={selectedFileId}
          activeFolderId={activeFolderId}
          onSelectFile={onSelectFile}
          onSelectFolder={onSelectFolder}
          onRequestRename={onRequestRename}
          onRequestDelete={onRequestDelete}
        />
      </div>
    </div>
  );
}
