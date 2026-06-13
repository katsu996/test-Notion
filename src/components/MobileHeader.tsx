"use client";

import { useApp } from "@/context/AppContext";

export function MobileHeader() {
  const { toggleSidebar, toggleTheme, state } = useApp();

  return (
    <header className="flex h-12 shrink-0 items-center justify-between border-b border-notion-border bg-notion-bg px-3 md:hidden safe-bottom">
      <button
        type="button"
        onClick={toggleSidebar}
        className="flex h-9 w-9 items-center justify-center rounded-md text-notion-muted hover:bg-notion-hover"
        aria-label="メニューを開く"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 12h18M3 6h18M3 18h18" />
        </svg>
      </button>
      <span className="truncate text-sm font-medium text-notion-text">
        {state.pages[state.currentPageId]?.title ?? "Notion Clone"}
      </span>
      <button
        type="button"
        onClick={toggleTheme}
        className="flex h-9 w-9 items-center justify-center rounded-md text-notion-muted hover:bg-notion-hover"
        aria-label="テーマ切替"
      >
        {state.theme === "light" ? "🌙" : "☀️"}
      </button>
    </header>
  );
}
