"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { SLASH_COMMANDS, type SlashCommandItem } from "@/lib/types";

interface SlashMenuProps {
  query: string;
  position: { top: number; left: number };
  onSelect: (item: SlashCommandItem) => void;
  onClose: () => void;
}

export function SlashMenu({ query, position, onSelect, onClose }: SlashMenuProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const menuRef = useRef<HTMLDivElement>(null);

  const filtered = SLASH_COMMANDS.filter((cmd) => {
    const q = query.toLowerCase();
    if (!q) return true;
    return (
      cmd.label.toLowerCase().includes(q) ||
      cmd.description.toLowerCase().includes(q) ||
      cmd.keywords.some((k) => k.toLowerCase().includes(q))
    );
  });

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (filtered.length === 0) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((i) => (i + 1) % filtered.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((i) => (i - 1 + filtered.length) % filtered.length);
      } else if (e.key === "Enter") {
        e.preventDefault();
        onSelect(filtered[selectedIndex]);
      }
    },
    [filtered, selectedIndex, onSelect]
  );

  if (filtered.length === 0) {
    return (
      <div
        ref={menuRef}
        className="fixed z-50 w-72 rounded-lg border border-notion-border bg-notion-bg p-3 shadow-xl"
        style={{ top: position.top, left: position.left }}
      >
        <p className="text-sm text-notion-muted">一致するブロックがありません</p>
      </div>
    );
  }

  return (
    <div
      ref={menuRef}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      className="fixed z-50 max-h-80 w-72 overflow-y-auto rounded-lg border border-notion-border bg-notion-bg py-1 shadow-xl notion-scroll"
      style={{ top: position.top, left: position.left }}
    >
      <div className="px-3 py-1.5 text-xs text-notion-muted">基本ブロック</div>
      {filtered.map((cmd, index) => (
        <button
          key={cmd.type}
          type="button"
          onMouseEnter={() => setSelectedIndex(index)}
          onClick={() => onSelect(cmd)}
          className={`flex w-full items-center gap-3 px-3 py-2 text-left transition-colors ${
            index === selectedIndex ? "bg-notion-hover" : "hover:bg-notion-hover"
          }`}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-notion-border bg-notion-bg text-xs font-medium">
            {cmd.icon}
          </span>
          <div className="min-w-0">
            <div className="text-sm font-medium text-notion-text">{cmd.label}</div>
            <div className="truncate text-xs text-notion-muted">{cmd.description}</div>
          </div>
        </button>
      ))}
    </div>
  );
}
