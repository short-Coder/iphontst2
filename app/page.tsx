"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Project } from "@/types/project";
import { createProject } from "@/lib/project";
import { loadProjects, upsertProject, deleteProject } from "@/lib/storage";
import { PromptModal, ConfirmModal } from "@/components/Modal/Modal";

export default function Home() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);

  useEffect(() => {
    setProjects(loadProjects());
    setLoaded(true);
  }, []);

  function handleCreate(name: string) {
    const project = createProject(name);
    upsertProject(project);
    setCreateOpen(false);
    router.push(`/editor/${project.id}`);
  }

  function handleDelete() {
    if (!deleteTarget) {
      return;
    }

    deleteProject(deleteTarget.id);
    setProjects((current) => current.filter((p) => p.id !== deleteTarget.id));
    setDeleteTarget(null);
  }

  const sorted = [...projects].sort((a, b) => b.updatedAt - a.updatedAt);

  return (
    <div className="flex flex-1 flex-col bg-zinc-50 dark:bg-black">
      <header className="flex items-center justify-between border-b border-black/10 px-5 py-4 dark:border-white/10">
        <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          My Web IDE
        </h1>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="flex h-10 items-center gap-1.5 rounded-full bg-blue-600 px-4 text-sm font-medium text-white hover:bg-blue-500"
        >
          ＋ 新規作成
        </button>
      </header>

      <main className="flex-1 px-4 py-4">
        {!loaded ? null : sorted.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 py-24 text-center">
            <p className="text-zinc-500">まだプロジェクトがありません</p>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="rounded-full bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-500"
            >
              最初のプロジェクトを作成
            </button>
          </div>
        ) : (
          <ul className="flex flex-col gap-2.5">
            {sorted.map((project) => (
              <li key={project.id}>
                <div className="flex items-center gap-2 rounded-xl border border-black/10 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-zinc-900">
                  <button
                    type="button"
                    onClick={() => router.push(`/editor/${project.id}`)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-50">
                      {project.name}
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-500">
                      更新: {formatDate(project.updatedAt)}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(project)}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-zinc-400 hover:bg-black/5 hover:text-red-500 dark:hover:bg-white/5"
                    aria-label="削除"
                  >
                    🗑
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>

      <PromptModal
        open={createOpen}
        title="新しいプロジェクト"
        label="プロジェクト名"
        initialValue="New Project"
        confirmLabel="作成"
        onCancel={() => setCreateOpen(false)}
        onSubmit={handleCreate}
      />

      <ConfirmModal
        open={deleteTarget !== null}
        title="プロジェクトを削除しますか?"
        description={
          deleteTarget
            ? `「${deleteTarget.name}」を削除すると元に戻せません。`
            : undefined
        }
        confirmLabel="削除する"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleString("ja-JP", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}
