"use client";

import { useState } from "react";
import type { ProjectFile } from "@/types/project";
import { getChildren } from "@/lib/file-system";

type FileTreeProps = {
  files: ProjectFile[];
  selectedFileId: string | null;
  activeFolderId: string | null;
  onSelectFile: (file: ProjectFile) => void;
  onSelectFolder: (folder: ProjectFile) => void;
  onRequestRename: (item: ProjectFile) => void;
  onRequestDelete: (item: ProjectFile) => void;
};

export default function FileTree({
  files,
  selectedFileId,
  activeFolderId,
  onSelectFile,
  onSelectFolder,
  onRequestRename,
  onRequestDelete,
}: FileTreeProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);

  function toggleFolder(id: string) {
    setExpandedIds((current) => {
      const next = new Set(current);

      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      return next;
    });
  }

  const rootItems = getChildren(files, null);

  if (rootItems.length === 0) {
    return (
      <p className="px-3 py-4 text-sm text-zinc-500">
        ファイルがありません。下の「＋」から作成してください。
      </p>
    );
  }

  return (
    <div className="w-full select-none">
      {rootItems.map((item) => (
        <FileTreeItem
          key={item.id}
          item={item}
          files={files}
          level={0}
          expandedIds={expandedIds}
          selectedFileId={selectedFileId}
          activeFolderId={activeFolderId}
          menuOpenId={menuOpenId}
          onToggleFolder={toggleFolder}
          onSelectFile={onSelectFile}
          onSelectFolder={onSelectFolder}
          onSetMenuOpenId={setMenuOpenId}
          onRequestRename={onRequestRename}
          onRequestDelete={onRequestDelete}
        />
      ))}
    </div>
  );
}

type FileTreeItemProps = {
  item: ProjectFile;
  files: ProjectFile[];
  level: number;
  expandedIds: Set<string>;
  selectedFileId: string | null;
  activeFolderId: string | null;
  menuOpenId: string | null;
  onToggleFolder: (id: string) => void;
  onSelectFile: (file: ProjectFile) => void;
  onSelectFolder: (folder: ProjectFile) => void;
  onSetMenuOpenId: (id: string | null) => void;
  onRequestRename: (item: ProjectFile) => void;
  onRequestDelete: (item: ProjectFile) => void;
};

function FileTreeItem({
  item,
  files,
  level,
  expandedIds,
  selectedFileId,
  activeFolderId,
  menuOpenId,
  onToggleFolder,
  onSelectFile,
  onSelectFolder,
  onSetMenuOpenId,
  onRequestRename,
  onRequestDelete,
}: FileTreeItemProps) {
  const isFolder = item.type === "folder";
  const isExpanded = expandedIds.has(item.id);
  const isSelected = isFolder
    ? item.id === activeFolderId
    : item.id === selectedFileId;
  const isMenuOpen = menuOpenId === item.id;

  const children = isFolder ? getChildren(files, item.id) : [];

  function handleClick() {
    if (isFolder) {
      onToggleFolder(item.id);
      onSelectFolder(item);
      return;
    }

    onSelectFile(item);
  }

  return (
    <div>
      <div
        className={`flex min-h-11 w-full items-center gap-1 rounded-md pr-1 text-sm transition-colors ${
          isSelected
            ? "bg-blue-500/20 text-blue-400"
            : "text-gray-200 hover:bg-white/5"
        }`}
      >
        <button
          type="button"
          onClick={handleClick}
          className="flex min-h-11 flex-1 items-center gap-2 text-left"
          style={{
            paddingLeft: `${12 + level * 20}px`,
          }}
        >
          <span className="w-5 text-center">
            {isFolder ? (isExpanded ? "📂" : "📁") : getFileIcon(item.name)}
          </span>
          <span className="truncate">{item.name}</span>
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSetMenuOpenId(isMenuOpen ? null : item.id);
          }}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-zinc-500 hover:bg-white/10 hover:text-zinc-300"
          aria-label="操作メニュー"
        >
          ⋮
        </button>
      </div>

      {isMenuOpen && (
        <div
          className="ml-3 mb-1 flex gap-2 rounded-md bg-white/5 px-2 py-1.5 text-xs"
          style={{ marginLeft: `${12 + level * 20}px` }}
        >
          <button
            type="button"
            onClick={() => {
              onSetMenuOpenId(null);
              onRequestRename(item);
            }}
            className="min-h-8 rounded px-2 text-zinc-300 hover:bg-white/10"
          >
            ✎ 名前変更
          </button>
          <button
            type="button"
            onClick={() => {
              onSetMenuOpenId(null);
              onRequestDelete(item);
            }}
            className="min-h-8 rounded px-2 text-red-400 hover:bg-white/10"
          >
            🗑 削除
          </button>
        </div>
      )}

      {isFolder && isExpanded && (
        <div>
          {children.map((child) => (
            <FileTreeItem
              key={child.id}
              item={child}
              files={files}
              level={level + 1}
              expandedIds={expandedIds}
              selectedFileId={selectedFileId}
              activeFolderId={activeFolderId}
              menuOpenId={menuOpenId}
              onToggleFolder={onToggleFolder}
              onSelectFile={onSelectFile}
              onSelectFolder={onSelectFolder}
              onSetMenuOpenId={onSetMenuOpenId}
              onRequestRename={onRequestRename}
              onRequestDelete={onRequestDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function getFileIcon(name: string): string {
  if (name.endsWith(".html")) {
    return "🌐";
  }

  if (name.endsWith(".css")) {
    return "🎨";
  }

  if (name.endsWith(".js")) {
    return "📜";
  }

  return "📄";
}
