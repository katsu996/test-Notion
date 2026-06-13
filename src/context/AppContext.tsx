"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import { loadState, saveState } from "@/lib/storage";
import {
  AppState,
  Block,
  BlockType,
  Page,
  createBlock,
  createInitialState,
  createPage,
} from "@/lib/types";

type Action =
  | { type: "HYDRATE"; state: AppState }
  | { type: "SET_CURRENT_PAGE"; pageId: string }
  | { type: "TOGGLE_SIDEBAR" }
  | { type: "SET_SIDEBAR"; open: boolean }
  | { type: "TOGGLE_THEME" }
  | { type: "ADD_PAGE"; parentId?: string | null }
  | { type: "DELETE_PAGE"; pageId: string }
  | { type: "UPDATE_PAGE"; pageId: string; updates: Partial<Pick<Page, "title" | "icon">> }
  | { type: "UPDATE_BLOCKS"; pageId: string; blocks: Block[] }
  | { type: "REPLACE_STATE"; state: AppState };

function getChildPages(pages: Record<string, Page>, parentId: string | null): Page[] {
  return Object.values(pages)
    .filter((p) => p.parentId === parentId)
    .sort((a, b) => a.createdAt - b.createdAt);
}

function deletePageRecursive(
  pages: Record<string, Page>,
  pageId: string
): Record<string, Page> {
  const next = { ...pages };
  const children = getChildPages(next, pageId);
  for (const child of children) {
    Object.assign(next, deletePageRecursive(next, child.id));
  }
  delete next[pageId];
  return next;
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "HYDRATE":
      return action.state;

    case "SET_CURRENT_PAGE":
      return { ...state, currentPageId: action.pageId };

    case "TOGGLE_SIDEBAR":
      return { ...state, sidebarOpen: !state.sidebarOpen };

    case "SET_SIDEBAR":
      return { ...state, sidebarOpen: action.open };

    case "TOGGLE_THEME":
      return {
        ...state,
        theme: state.theme === "light" ? "dark" : "light",
      };

    case "ADD_PAGE": {
      const page = createPage("無題", action.parentId ?? null);
      return {
        ...state,
        pages: { ...state.pages, [page.id]: page },
        currentPageId: page.id,
        sidebarOpen: state.sidebarOpen,
      };
    }

    case "DELETE_PAGE": {
      if (Object.keys(state.pages).length <= 1) return state;
      const pages = deletePageRecursive(state.pages, action.pageId);
      const remaining = Object.keys(pages);
      const currentPageId =
        state.currentPageId === action.pageId
          ? remaining[0]
          : state.currentPageId;
      return { ...state, pages, currentPageId };
    }

    case "UPDATE_PAGE": {
      const page = state.pages[action.pageId];
      if (!page) return state;
      return {
        ...state,
        pages: {
          ...state.pages,
          [action.pageId]: {
            ...page,
            ...action.updates,
            updatedAt: Date.now(),
          },
        },
      };
    }

    case "UPDATE_BLOCKS": {
      const page = state.pages[action.pageId];
      if (!page) return state;
      return {
        ...state,
        pages: {
          ...state.pages,
          [action.pageId]: {
            ...page,
            blocks: action.blocks,
            updatedAt: Date.now(),
          },
        },
      };
    }

    case "REPLACE_STATE":
      return action.state;

    default:
      return state;
  }
}

interface AppContextValue {
  state: AppState;
  currentPage: Page | null;
  childPages: (parentId: string | null) => Page[];
  setCurrentPage: (pageId: string) => void;
  toggleSidebar: () => void;
  setSidebar: (open: boolean) => void;
  toggleTheme: () => void;
  addPage: (parentId?: string | null) => void;
  deletePage: (pageId: string) => void;
  updatePage: (pageId: string, updates: Partial<Pick<Page, "title" | "icon">>) => void;
  updateBlocks: (pageId: string, blocks: Block[]) => void;
  replaceState: (state: AppState) => void;
  addBlock: (pageId: string, afterIndex: number, type?: BlockType) => void;
  updateBlock: (pageId: string, blockId: string, updates: Partial<Block>) => void;
  deleteBlock: (pageId: string, blockId: string) => void;
  changeBlockType: (pageId: string, blockId: string, type: BlockType) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, createInitialState() as AppState);

  useEffect(() => {
    dispatch({ type: "HYDRATE", state: loadState() });
  }, []);

  useEffect(() => {
    saveState(state);
    document.documentElement.classList.toggle("dark", state.theme === "dark");
  }, [state]);

  const currentPage = state.pages[state.currentPageId] ?? null;

  const childPages = useCallback(
    (parentId: string | null) => getChildPages(state.pages, parentId),
    [state.pages]
  );

  const updateBlocks = useCallback((pageId: string, blocks: Block[]) => {
    dispatch({ type: "UPDATE_BLOCKS", pageId, blocks });
  }, []);

  const addBlock = useCallback(
    (pageId: string, afterIndex: number, type: BlockType = "paragraph") => {
      const page = state.pages[pageId];
      if (!page) return;
      const blocks = [...page.blocks];
      blocks.splice(afterIndex + 1, 0, createBlock(type));
      updateBlocks(pageId, blocks);
    },
    [state.pages, updateBlocks]
  );

  const updateBlock = useCallback(
    (pageId: string, blockId: string, updates: Partial<Block>) => {
      const page = state.pages[pageId];
      if (!page) return;
      const blocks = page.blocks.map((b) =>
        b.id === blockId ? { ...b, ...updates } : b
      );
      updateBlocks(pageId, blocks);
    },
    [state.pages, updateBlocks]
  );

  const deleteBlock = useCallback(
    (pageId: string, blockId: string) => {
      const page = state.pages[pageId];
      if (!page || page.blocks.length <= 1) return;
      const blocks = page.blocks.filter((b) => b.id !== blockId);
      updateBlocks(pageId, blocks);
    },
    [state.pages, updateBlocks]
  );

  const changeBlockType = useCallback(
    (pageId: string, blockId: string, type: BlockType) => {
      const page = state.pages[pageId];
      if (!page) return;
      const blocks = page.blocks.map((b) => {
        if (b.id !== blockId) return b;
        return {
          ...createBlock(type, b.content),
          id: b.id,
          checked: type === "todo" ? b.checked ?? false : undefined,
          icon: type === "callout" ? b.icon ?? "💡" : undefined,
        };
      });
      updateBlocks(pageId, blocks);
    },
    [state.pages, updateBlocks]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      currentPage,
      childPages,
      setCurrentPage: (pageId) =>
        dispatch({ type: "SET_CURRENT_PAGE", pageId }),
      toggleSidebar: () => dispatch({ type: "TOGGLE_SIDEBAR" }),
      setSidebar: (open) => dispatch({ type: "SET_SIDEBAR", open }),
      toggleTheme: () => dispatch({ type: "TOGGLE_THEME" }),
      addPage: (parentId) => dispatch({ type: "ADD_PAGE", parentId }),
      deletePage: (pageId) => dispatch({ type: "DELETE_PAGE", pageId }),
      updatePage: (pageId, updates) =>
        dispatch({ type: "UPDATE_PAGE", pageId, updates }),
      updateBlocks,
      replaceState: (s) => dispatch({ type: "REPLACE_STATE", state: s }),
      addBlock,
      updateBlock,
      deleteBlock,
      changeBlockType,
    }),
    [
      state,
      currentPage,
      childPages,
      updateBlocks,
      addBlock,
      updateBlock,
      deleteBlock,
      changeBlockType,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}

export { getChildPages };
