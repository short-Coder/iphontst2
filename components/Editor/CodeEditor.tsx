"use client";

import { useRef, type KeyboardEvent } from "react";

type CodeEditorProps = {
  fileName: string;
  value: string;
  onChange: (value: string) => void;
};

export default function CodeEditor({
  fileName,
  value,
  onChange,
}: CodeEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key !== "Tab") {
      return;
    }

    e.preventDefault();

    const textarea = e.currentTarget;
    const { selectionStart, selectionEnd } = textarea;
    const next =
      value.slice(0, selectionStart) + "  " + value.slice(selectionEnd);

    onChange(next);

    requestAnimationFrame(() => {
      textarea.selectionStart = textarea.selectionEnd = selectionStart + 2;
    });
  }

  return (
    <div className="flex h-full flex-col bg-[#1e1e1e]">
      <div className="flex h-10 shrink-0 items-center border-b border-white/10 px-3 text-xs text-zinc-400">
        {fileName}
      </div>
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        className="min-h-0 flex-1 resize-none bg-transparent p-4 font-mono text-[13px] leading-6 text-zinc-100 outline-none"
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        placeholder="ここにコードを入力..."
      />
    </div>
  );
}
