"use client";

import { useState, useRef, useEffect } from "react";
import { useApp } from "@/context/AppContext";
import { exportState, importState } from "@/lib/storage";
import { PAGE_ICONS } from "@/lib/types";

interface PageTreeItemProps {
  pageId: string;
  depth?: number;
}

function PageTreeItem({ pageId, depth = 0 }: PageTreeItemProps) {
  const {
    state,
    setCurrentPage,
    childPages,
    deletePage,
    updatePage,
    addPage,
    setSidebar,
  } = useApp();
  const page = state.pages[pageId];
  const children = childPages(pageId);
  const [expanded, setExpanded] = useState(true);
  const [showMenu, setShowMenu] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const menuRef = useRef<HTMLDivElement>(null);
  const isActive = state.currentPageId === pageId;

  useEffect(() => {
    if (!showMenu) return;
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [showMenu]);

  if (!page) return null;

  const handleRename = () => {
    setEditTitle(page.title);
    setEditing(true);
    setShowMenu(false);
  };

  const commitRename = () => {
    if (editTitle.trim()) {
      updatePage(pageId, { title: editTitle.trim() });
    }
    setEditing(false);
  };

  return (
    <div>
      <div
        className="group relative flex items-center"
        style={{ paddingLeft: `${8 + depth * 12}px` }}
      >
        {children.length > 0 ? (
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="mr-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded text-notion-muted hover:bg-notion-hover"
            aria-label={expanded ? "折りたたむ" : "展開する"}
          >
            <svg
              width="10"
              height="10"
              viewBox="0 0 10 10"
              className={`transition-transform ${expanded ? "rotate-90" : ""}`}
              fill="currentColor"
            >
              <path d="M3 1.5L7.5 5 3 8.5" />
            </svg>
          </button>
        ) : (
          <span className="mr-0.5 w-5 shrink-0" />
        )}

        {editing ? (
          <input
            autoFocus
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onBlur={commitRename}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitRename();
              if (e.key === "Escape") setEditing(false);
            }}
            className="min-w-0 flex-1 rounded bg-notion-bg px-1 py-0.5 text-sm outline-none ring-1 ring-notion-accent"
          />
        ) : (
          <button
            type="button"
            onClick={() => {
              setCurrentPage(pageId);
              if (window.innerWidth < 768) {
                setSidebar(false);
              }
            }}
            className={`flex min-w-0 flex-1 items-center gap-1.5 rounded-md px-1.5 py-1 text-left text-sm transition-colors ${
              isActive
                ? "bg-notion-hover font-medium text-notion-text"
                : "text-notion-muted hover:bg-notion-hover hover:text-notion-text"
            }`}
          >
            <span className="shrink-0 text-base leading-none">{page.icon}</span>
            <span className="truncate">{page.title || "無題"}</span>
          </button>
        )}

        <div className="relative shrink-0" ref={menuRef}>
          <button
            type="button"
            onClick={() => setShowMenu(!showMenu)}
            className="flex h-6 w-6 items-center justify-center rounded opacity-0 transition-opacity group-hover:opacity-100 hover:bg-notion-hover md:opacity-0 [.group:hover_&]:opacity-100 max-md:opacity-100"
            aria-label="ページメニュー"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" className="text-notion-muted">
              <circle cx="3" cy="8" r="1.5" />
              <circle cx="8" cy="8" r="1.5" />
              <circle cx="13" cy="8" r="1.5" />
            </svg>
          </button>

          {showMenu && (
            <div className="absolute right-0 top-full z-50 mt-1 w-44 rounded-lg border border-notion-border bg-notion-bg py-1 shadow-lg">
              <button
                type="button"
                onClick={() => {
                  addPage(pageId);
                  setShowMenu(false);
                }}
                className="flex w-full px-3 py-1.5 text-left text-sm hover:bg-notion-hover"
              >
                サブページを追加
              </button>
              <button
                type="button"
                onClick={handleRename}
                className="flex w-full px-3 py-1.5 text-left text-sm hover:bg-notion-hover"
              >
                名前を変更
              </button>
              <div className="my-1 border-t border-notion-border" />
              <div className="px-3 py-1 text-xs text-notion-muted">アイコン</div>
              <div className="flex flex-wrap gap-0.5 px-2 pb-1">
                {PAGE_ICONS.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => {
                      updatePage(pageId, { icon });
                      setShowMenu(false);
                    }}
                    className="flex h-7 w-7 items-center justify-center rounded hover:bg-notion-hover"
                  >
                    {icon}
                  </button>
                ))}
              </div>
              <div className="my-1 border-t border-notion-border" />
              <button
                type="button"
                onClick={() => {
                  deletePage(pageId);
                  setShowMenu(false);
                }}
                className="flex w-full px-3 py-1.5 text-left text-sm text-red-500 hover:bg-notion-hover"
              >
                削除
              </button>
            </div>
          )}
        </div>
      </div>

      {expanded &&
        children.map((child) => (
          <PageTreeItem key={child.id} pageId={child.id} depth={depth + 1} />
        ))}
    </div>
  );
}

export function Sidebar() {
  const { state, addPage, toggleTheme, replaceState, setSidebar, setCurrentPage } =
    useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const rootPages = Object.values(state.pages)
    .filter((p) => p.parentId === null)
    .sort((a, b) => a.createdAt - b.createdAt);

  const handleExport = () => {
    const blob = new Blob([exportState(state)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `notion-clone-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const imported = importState(reader.result as string);
      if (imported) replaceState(imported);
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 flex w-[260px] flex-col border-r border-notion-border bg-notion-sidebar transition-transform duration-200 md:relative md:translate-x-0 ${
        state.sidebarOpen ? "translate-x-0" : "-translate-x-full md:w-0 md:border-0 md:overflow-hidden"
      }`}
    >
      <div className="flex h-12 shrink-0 items-center justify-between px-3 pt-safe">
        <button
          type="button"
          onClick={() => {
            const first = rootPages[0];
            if (first) setCurrentPage(first.id);
          }}
          className="flex items-center gap-2 rounded-md px-2 py-1 text-sm font-semibold hover:bg-notion-hover"
        >
          <span className="text-lg">📝</span>
          <span>Workspace</span>
        </button>
        <button
          type="button"
          onClick={toggleTheme}
          className="hidden h-8 w-8 items-center justify-center rounded-md text-notion-muted hover:bg-notion-hover md:flex"
          aria-label="テーマ切替"
        >
          {state.theme === "light" ? "🌙" : "☀️"}
        </button>
      </div>

      <div className="notion-scroll flex-1 overflow-y-auto px-2 pb-2">
        <div className="mb-1 px-2 text-xs font-medium uppercase tracking-wide text-notion-muted">
          プライベート
        </div>
        {rootPages.map((page) => (
          <PageTreeItem key={page.id} pageId={page.id} />
        ))}

        <button
          type="button"
          onClick={() => addPage(null)}
          className="mt-1 flex w-full items-center gap-2 rounded-md px-3 py-1.5 text-sm text-notion-muted hover:bg-notion-hover hover:text-notion-text"
        >
          <span className="text-base leading-none">+</span>
          <span>新規ページ</span>
        </button>
      </div>

      <div className="shrink-0 border-t border-notion-border p-2 safe-bottom">
        <div className="flex gap-1">
          <button
            type="button"
            onClick={handleExport}
            className="flex-1 rounded-md px-2 py-1.5 text-xs text-notion-muted hover:bg-notion-hover"
          >
            エクスポート
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 rounded-md px-2 py-1.5 text-xs text-notion-muted hover:bg-notion-hover"
          >
            インポート
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            className="hidden"
            onChange={handleImport}
          />
        </div>
        <button
          type="button"
          onClick={() => setSidebar(false)}
          className="mt-1 w-full rounded-md px-2 py-1.5 text-xs text-notion-muted hover:bg-notion-hover md:hidden"
        >
          サイドバーを閉じる
        </button>
      </div>
    </aside>
  );
}
