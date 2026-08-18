"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import type { Project, ProjectFile } from "@/types/project";
import { getProject, upsertProject } from "@/lib/storage";
import {
  createFile,
  createFolder,
  deleteFile,
  findFile,
  renameFile,
  updateFileContent,
} from "@/lib/file-system";
import FilesPane from "@/components/IDE/FilesPane";
import TabBar, { type IDETab } from "@/components/IDE/TabBar";
import CodeEditor from "@/components/Editor/CodeEditor";
import Preview from "@/components/Preview/Preview";
import { PromptModal, ConfirmModal } from "@/components/Modal/Modal";

type ModalState =
  | { type: "none" }
  | { type: "createFile" }
  | { type: "createFolder" }
  | { type: "rename"; target: ProjectFile }
  | { type: "delete"; target: ProjectFile };

export default function EditorPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const [project, setProject] = useState<Project | null | undefined>(
    undefined
  );
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<IDETab>("files");
  const [modal, setModal] = useState<ModalState>({ type: "none" });
  const [modalError, setModalError] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<"saved" | "saving">("saved");

  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const loaded = getProject(params.id);
    setProject(loaded ?? null);

    if (loaded && loaded.files.length > 0) {
      const firstFile = loaded.files.find((f) => f.type === "file");
      setSelectedFileId(firstFile?.id ?? null);
    }
  }, [params.id]);

  function persist(updated: Project) {
    setSaveState("saving");

    if (saveTimer.current) {
      clearTimeout(saveTimer.current);
    }

    saveTimer.current = setTimeout(() => {
      upsertProject({ ...updated, updatedAt: Date.now() });
      setSaveState("saved");
    }, 300);
  }

  function updateProjectFiles(nextFiles: ProjectFile[]) {
    setProject((current) => {
      if (!current) {
        return current;
      }

      const updated: Project = { ...current, files: nextFiles };
      persist(updated);
      return updated;
    });
  }

  if (project === undefined) {
    return null;
  }

  if (project === null) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 bg-zinc-950 text-zinc-400">
        <p>プロジェクトが見つかりませんでした。</p>
        <button
          type="button"
          onClick={() => router.push("/")}
          className="rounded-full bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-500"
        >
          ホームに戻る
        </button>
      </div>
    );
  }

  const selectedFile = selectedFileId
    ? findFile(project.files, selectedFileId)
    : undefined;

  function handleSelectFile(file: ProjectFile) {
    setSelectedFileId(file.id);
    setActiveTab("code");
  }

  function handleSelectFolder(folder: ProjectFile) {
    setActiveFolderId((current) => (current === folder.id ? null : folder.id));
  }

  function handleContentChange(content: string) {
    if (!selectedFile) {
      return;
    }

    updateProjectFiles(
      updateFileContent(project!.files, selectedFile.id, content)
    );
  }

  function closeModal() {
    setModal({ type: "none" });
    setModalError(null);
  }

  function handleCreateFile(name: string) {
    try {
      const next = createFile(project!.files, name, activeFolderId);
      updateProjectFiles(next);
      const created = next[next.length - 1];
      setSelectedFileId(created.id);
      setActiveTab("code");
      closeModal();
    } catch (err) {
      setModalError(err instanceof Error ? err.message : "作成に失敗しました");
    }
  }

  function handleCreateFolder(name: string) {
    try {
      const next = createFolder(project!.files, name, activeFolderId);
      updateProjectFiles(next);
      closeModal();
    } catch (err) {
      setModalError(err instanceof Error ? err.message : "作成に失敗しました");
    }
  }

  function handleRename(newName: string) {
    if (modal.type !== "rename") {
      return;
    }

    try {
      const next = renameFile(project!.files, modal.target.id, newName);
      updateProjectFiles(next);
      closeModal();
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : "名前の変更に失敗しました"
      );
    }
  }

  function handleDelete() {
    if (modal.type !== "delete") {
      return;
    }

    const target = modal.target;
    const next = deleteFile(project!.files, target.id);
    updateProjectFiles(next);

    if (selectedFileId === target.id) {
      setSelectedFileId(null);
    }

    if (activeFolderId === target.id) {
      setActiveFolderId(null);
    }

    closeModal();
  }

  return (
    <div className="flex h-dvh flex-col bg-zinc-950">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-white/10 px-3">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={() => router.push("/")}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/10"
            aria-label="戻る"
          >
            ←
          </button>
          <span className="truncate text-sm font-medium text-zinc-100">
            {project.name}
          </span>
        </div>
        <span className="shrink-0 text-xs text-zinc-500">
          {saveState === "saving" ? "保存中…" : "保存済み"}
        </span>
      </header>

      {/* モバイル: タブ切り替えで1ペインずつ表示 */}
      <div className="min-h-0 flex-1 md:hidden">
        {activeTab === "files" && (
          <FilesPane
            files={project.files}
            selectedFileId={selectedFileId}
            activeFolderId={activeFolderId}
            onSelectFile={handleSelectFile}
            onSelectFolder={handleSelectFolder}
            onRequestRename={(item) => setModal({ type: "rename", target: item })}
            onRequestDelete={(item) => setModal({ type: "delete", target: item })}
            onRequestCreateFile={() => setModal({ type: "createFile" })}
            onRequestCreateFolder={() => setModal({ type: "createFolder" })}
          />
        )}

        {activeTab === "code" &&
          (selectedFile ? (
            <CodeEditor
              fileName={selectedFile.name}
              value={selectedFile.content ?? ""}
              onChange={handleContentChange}
            />
          ) : (
            <EmptyEditorState />
          ))}

        {activeTab === "preview" && <Preview files={project.files} />}
      </div>

      {/* デスクトップ: 3ペイン同時表示 */}
      <div className="hidden min-h-0 flex-1 md:grid md:grid-cols-[240px_1fr_1fr]">
        <FilesPane
          files={project.files}
          selectedFileId={selectedFileId}
          activeFolderId={activeFolderId}
          onSelectFile={handleSelectFile}
          onSelectFolder={handleSelectFolder}
          onRequestRename={(item) => setModal({ type: "rename", target: item })}
          onRequestDelete={(item) => setModal({ type: "delete", target: item })}
          onRequestCreateFile={() => setModal({ type: "createFile" })}
          onRequestCreateFolder={() => setModal({ type: "createFolder" })}
        />

        {selectedFile ? (
          <CodeEditor
            fileName={selectedFile.name}
            value={selectedFile.content ?? ""}
            onChange={handleContentChange}
          />
        ) : (
          <EmptyEditorState />
        )}

        <Preview files={project.files} />
      </div>

      <TabBar active={activeTab} onChange={setActiveTab} />

      <PromptModal
        open={modal.type === "createFile"}
        title="新規ファイル"
        label="ファイル名(例: about.html)"
        initialValue=""
        confirmLabel="作成"
        errorMessage={modalError}
        onCancel={closeModal}
        onSubmit={handleCreateFile}
      />

      <PromptModal
        open={modal.type === "createFolder"}
        title="新規フォルダ"
        label="フォルダ名"
        initialValue=""
        confirmLabel="作成"
        errorMessage={modalError}
        onCancel={closeModal}
        onSubmit={handleCreateFolder}
      />

      <PromptModal
        open={modal.type === "rename"}
        title="名前を変更"
        label="新しい名前"
        initialValue={modal.type === "rename" ? modal.target.name : ""}
        confirmLabel="変更"
        errorMessage={modalError}
        onCancel={closeModal}
        onSubmit={handleRename}
      />

      <ConfirmModal
        open={modal.type === "delete"}
        title="削除しますか?"
        description={
          modal.type === "delete"
            ? `「${modal.target.name}」を削除すると元に戻せません。`
            : undefined
        }
        confirmLabel="削除する"
        onCancel={closeModal}
        onConfirm={handleDelete}
      />
    </div>
  );
}

function EmptyEditorState() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-1 bg-[#1e1e1e] text-zinc-500">
      <p className="text-sm">ファイルを選択してください</p>
    </div>
  );
}
