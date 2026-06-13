export type BlockType =
  | "paragraph"
  | "heading1"
  | "heading2"
  | "heading3"
  | "bulleted_list"
  | "numbered_list"
  | "todo"
  | "quote"
  | "code"
  | "divider"
  | "callout";

export interface Block {
  id: string;
  type: BlockType;
  content: string;
  checked?: boolean;
  icon?: string;
}

export interface Page {
  id: string;
  title: string;
  icon: string;
  parentId: string | null;
  blocks: Block[];
  createdAt: number;
  updatedAt: number;
}

export interface AppState {
  pages: Record<string, Page>;
  currentPageId: string;
  sidebarOpen: boolean;
  theme: "light" | "dark";
}

export interface SlashCommandItem {
  type: BlockType;
  label: string;
  description: string;
  icon: string;
  keywords: string[];
}

export const SLASH_COMMANDS: SlashCommandItem[] = [
  {
    type: "paragraph",
    label: "テキスト",
    description: "通常のテキストを入力",
    icon: "T",
    keywords: ["text", "paragraph", "テキスト", "p"],
  },
  {
    type: "heading1",
    label: "見出し 1",
    description: "大きな見出し",
    icon: "H1",
    keywords: ["h1", "heading1", "見出し1", "見出し 1"],
  },
  {
    type: "heading2",
    label: "見出し 2",
    description: "中くらいの見出し",
    icon: "H2",
    keywords: ["h2", "heading2", "見出し2", "見出し 2"],
  },
  {
    type: "heading3",
    label: "見出し 3",
    description: "小さな見出し",
    icon: "H3",
    keywords: ["h3", "heading3", "見出し3", "見出し 3"],
  },
  {
    type: "bulleted_list",
    label: "箇条書き",
    description: "箇条書きリストを作成",
    icon: "•",
    keywords: ["bullet", "list", "ul", "箇条書き"],
  },
  {
    type: "numbered_list",
    label: "番号付きリスト",
    description: "番号付きリストを作成",
    icon: "1.",
    keywords: ["numbered", "ol", "番号", "リスト"],
  },
  {
    type: "todo",
    label: "To-do",
    description: "チェックリストを作成",
    icon: "☑",
    keywords: ["todo", "checkbox", "check", "タスク", "チェック"],
  },
  {
    type: "quote",
    label: "引用",
    description: "引用ブロックを作成",
    icon: "❝",
    keywords: ["quote", "引用"],
  },
  {
    type: "callout",
    label: "コールアウト",
    description: "目立つメモを作成",
    icon: "💡",
    keywords: ["callout", "コールアウト", "メモ"],
  },
  {
    type: "code",
    label: "コード",
    description: "コードスニペットを作成",
    icon: "</>",
    keywords: ["code", "コード"],
  },
  {
    type: "divider",
    label: "区切り線",
    description: "視覚的な区切り線",
    icon: "—",
    keywords: ["divider", "hr", "区切り", "線"],
  },
];

export const PAGE_ICONS = [
  "📄",
  "📝",
  "📋",
  "📌",
  "💡",
  "🎯",
  "🚀",
  "⭐",
  "🔖",
  "📚",
  "🗂️",
  "✅",
  "💼",
  "🏠",
  "🎨",
];

export function createBlock(type: BlockType = "paragraph", content = ""): Block {
  return {
    id: crypto.randomUUID(),
    type,
    content,
    checked: type === "todo" ? false : undefined,
    icon: type === "callout" ? "💡" : undefined,
  };
}

export function createPage(
  title = "無題",
  parentId: string | null = null
): Page {
  const now = Date.now();
  return {
    id: crypto.randomUUID(),
    title,
    icon: "📄",
    parentId,
    blocks: [createBlock()],
    createdAt: now,
    updatedAt: now,
  };
}

export function createInitialState(): AppState {
  const welcome = createPage("ようこそ");
  welcome.icon = "👋";
  welcome.blocks = [
    createBlock("heading1", "Notion Clone へようこそ"),
    createBlock(
      "paragraph",
      "これは Notion に似たドキュメントエディタです。左のサイドバーからページを追加・切り替えできます。"
    ),
    createBlock("heading2", "使い方"),
    createBlock("bulleted_list", "「+ 新規ページ」でページを追加"),
    createBlock("bulleted_list", "「/」でブロックタイプを選択"),
    createBlock("bulleted_list", "Enter で新しいブロック、Backspace で空ブロックを削除"),
    createBlock("todo", "最初のタスクを追加してみましょう"),
    createBlock("callout", "データはブラウザの LocalStorage に自動保存されます。"),
    createBlock("divider", ""),
    createBlock("paragraph", "さあ、書き始めましょう！"),
  ];

  const notes = createPage("メモ");
  notes.icon = "📝";
  notes.blocks = [
    createBlock("heading2", "クイックメモ"),
    createBlock("paragraph", "ここにメモを書いてください..."),
  ];

  return {
    pages: {
      [welcome.id]: welcome,
      [notes.id]: notes,
    },
    currentPageId: welcome.id,
    sidebarOpen: true,
    theme: "light",
  };
}
