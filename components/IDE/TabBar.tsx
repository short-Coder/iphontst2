"use client";

export type IDETab = "files" | "code" | "preview";

type TabBarProps = {
  active: IDETab;
  onChange: (tab: IDETab) => void;
};

const TABS: { id: IDETab; label: string; icon: string }[] = [
  { id: "files", label: "ファイル", icon: "📁" },
  { id: "code", label: "コード", icon: "📝" },
  { id: "preview", label: "プレビュー", icon: "▶️" },
];

export default function TabBar({ active, onChange }: TabBarProps) {
  return (
    <nav className="flex h-16 shrink-0 border-t border-white/10 bg-zinc-950 pb-[env(safe-area-inset-bottom)] md:hidden">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          className={`flex flex-1 flex-col items-center justify-center gap-0.5 text-xs ${
            active === tab.id ? "text-blue-400" : "text-zinc-500"
          }`}
        >
          <span className="text-base">{tab.icon}</span>
          {tab.label}
        </button>
      ))}
    </nav>
  );
}
