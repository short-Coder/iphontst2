"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

type ModalProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
};

export function Modal({ open, title, onClose, children }: ModalProps) {
  if (!open) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-t-2xl bg-zinc-900 p-5 shadow-xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="mb-4 text-base font-semibold text-zinc-100">
          {title}
        </h2>
        {children}
      </div>
    </div>
  );
}

type PromptModalProps = {
  open: boolean;
  title: string;
  label: string;
  initialValue?: string;
  confirmLabel?: string;
  onCancel: () => void;
  onSubmit: (value: string) => void;
  errorMessage?: string | null;
};

/**
 * ファイル名・フォルダ名の入力用モーダル(新規作成・リネームで共用)
 */
export function PromptModal({
  open,
  title,
  label,
  initialValue = "",
  confirmLabel = "作成",
  onCancel,
  onSubmit,
  errorMessage,
}: PromptModalProps) {
  const [value, setValue] = useState(initialValue);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setValue(initialValue);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open, initialValue]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = value.trim();

    if (!trimmed) {
      return;
    }

    onSubmit(trimmed);
  }

  return (
    <Modal open={open} title={title} onClose={onCancel}>
      <form onSubmit={handleSubmit}>
        <label className="mb-1.5 block text-xs text-zinc-400">{label}</label>
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2.5 text-sm text-zinc-100 outline-none focus:border-blue-500"
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
        />
        {errorMessage && (
          <p className="mt-2 text-xs text-red-400">{errorMessage}</p>
        )}
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-11 rounded-lg px-4 text-sm text-zinc-300 hover:bg-white/5"
          >
            キャンセル
          </button>
          <button
            type="submit"
            className="min-h-11 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white hover:bg-blue-500"
          >
            {confirmLabel}
          </button>
        </div>
      </form>
    </Modal>
  );
}

type ConfirmModalProps = {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  danger?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

/**
 * 削除確認などのYes/Noモーダル
 */
export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = "削除",
  danger = true,
  onCancel,
  onConfirm,
}: ConfirmModalProps) {
  return (
    <Modal open={open} title={title} onClose={onCancel}>
      {description && (
        <p className="mb-4 text-sm text-zinc-400">{description}</p>
      )}
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-11 rounded-lg px-4 text-sm text-zinc-300 hover:bg-white/5"
        >
          キャンセル
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className={`min-h-11 rounded-lg px-4 text-sm font-medium text-white ${
            danger
              ? "bg-red-600 hover:bg-red-500"
              : "bg-blue-600 hover:bg-blue-500"
          }`}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
