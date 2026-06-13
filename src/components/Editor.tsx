"use client";

import { useRef, useCallback, useEffect } from "react";
import { useApp } from "@/context/AppContext";
import { BlockItem } from "./BlockItem";
import { PAGE_ICONS } from "@/lib/types";

export function Editor() {
  const { currentPage, updatePage, state, setSidebar } = useApp();
  const blockRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const titleRef = useRef<HTMLTextAreaElement>(null);

  const focusBlock = useCallback((index: number) => {
    setTimeout(() => {
      const wrapper = document.querySelector(
        `[data-block-index="${index}"] [contenteditable]`
      ) as HTMLElement | null;
      if (wrapper) {
        wrapper.focus();
        const range = document.createRange();
        const sel = window.getSelection();
        if (wrapper.childNodes.length > 0) {
          range.selectNodeContents(wrapper);
          range.collapse(false);
        } else {
          range.setStart(wrapper, 0);
          range.collapse(true);
        }
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
    }, 10);
  }, []);

  const onFocusNext = useCallback(
    (index: number) => focusBlock(index + 1),
    [focusBlock]
  );

  const onFocusPrev = useCallback(
    (index: number) => focusBlock(Math.max(0, index - 1)),
    [focusBlock]
  );

  useEffect(() => {
    if (titleRef.current && currentPage) {
      titleRef.current.style.height = "auto";
      titleRef.current.style.height = `${titleRef.current.scrollHeight}px`;
    }
  }, [currentPage?.title, currentPage?.id]);

  if (!currentPage) {
    return (
      <div className="flex flex-1 items-center justify-center text-notion-muted">
        ページを選択してください
      </div>
    );
  }

  let numberedCounter = 0;

  return (
    <div className="notion-scroll flex-1 overflow-y-auto">
      <div className="mx-auto w-full max-w-[720px] px-4 pb-32 pt-6 md:px-16 md:pt-12 safe-bottom">
        {/* Page header */}
        <div className="mb-2">
          <button
            type="button"
            onClick={() => {
              const idx = PAGE_ICONS.indexOf(currentPage.icon);
              updatePage(currentPage.id, {
                icon: PAGE_ICONS[(idx + 1) % PAGE_ICONS.length],
              });
            }}
            className="mb-2 flex h-16 w-16 items-center justify-center rounded hover:bg-notion-hover md:h-[78px] md:w-[78px]"
            aria-label="ページアイコンを変更"
          >
            <span className="text-5xl leading-none md:text-[78px]">
              {currentPage.icon}
            </span>
          </button>

          <textarea
            ref={titleRef}
            value={currentPage.title}
            onChange={(e) => {
              updatePage(currentPage.id, { title: e.target.value });
              e.target.style.height = "auto";
              e.target.style.height = `${e.target.scrollHeight}px`;
            }}
            placeholder="無題"
            rows={1}
            className="w-full resize-none overflow-hidden bg-transparent text-3xl font-bold leading-tight text-notion-text outline-none placeholder:text-notion-muted md:text-[2.5rem]"
          />
        </div>

        {/* Desktop toolbar hint */}
        <div className="mb-6 hidden items-center gap-2 text-xs text-notion-muted md:flex">
          <button
            type="button"
            onClick={() => setSidebar(true)}
            className="rounded px-2 py-1 hover:bg-notion-hover"
          >
            ☰ サイドバー
          </button>
          <span>·</span>
          <span>最終更新: {new Date(currentPage.updatedAt).toLocaleString("ja-JP")}</span>
        </div>

        {/* Blocks */}
        <div className="relative pl-0 md:pl-8">
          {currentPage.blocks.map((block, index) => {
            if (block.type === "numbered_list") {
              numberedCounter++;
            } else {
              numberedCounter = 0;
            }

            return (
              <div
                key={block.id}
                data-block-index={index}
                ref={(el) => {
                  if (el) blockRefs.current.set(index, el);
                  else blockRefs.current.delete(index);
                }}
              >
                <BlockItem
                  block={block}
                  index={index}
                  pageId={currentPage.id}
                  listNumber={numberedCounter}
                  onFocusNext={onFocusNext}
                  onFocusPrev={onFocusPrev}
                />
              </div>
            );
          })}
        </div>

        {/* Empty click area to add content feel */}
        <div
          className="mt-4 min-h-[40vh] cursor-text"
          onClick={() => {
            const lastIndex = currentPage.blocks.length - 1;
            focusBlock(lastIndex);
          }}
          aria-hidden
        />
      </div>
    </div>
  );
}
