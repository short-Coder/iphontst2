"use client";

import { useMemo, useState } from "react";
import type { ProjectFile } from "@/types/project";
import { buildPreviewDocument } from "@/lib/preview";

type PreviewProps = {
  files: ProjectFile[];
};

export default function Preview({ files }: PreviewProps) {
  const [reloadKey, setReloadKey] = useState(0);

  const doc = useMemo(
    () => buildPreviewDocument(files),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [files, reloadKey]
  );

  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-black/10 bg-zinc-50 px-3">
        <span className="text-xs text-zinc-500">プレビュー</span>
        <button
          type="button"
          onClick={() => setReloadKey((k) => k + 1)}
          className="rounded-md px-2 py-1 text-xs text-zinc-500 hover:bg-black/5"
        >
          ⟳ 再読み込み
        </button>
      </div>
      <iframe
        key={reloadKey}
        title="preview"
        srcDoc={doc}
        sandbox="allow-scripts allow-modals allow-forms"
        className="min-h-0 flex-1 w-full border-0"
      />
    </div>
  );
}
