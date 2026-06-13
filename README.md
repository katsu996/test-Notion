# Notion Clone

Notion に似たドキュメント作成アプリです。ログイン・共同編集は不要で、データはブラウザの **LocalStorage** に自動保存されます。

## 機能

- **ブロックエディタ** — 段落、見出し（H1/H2/H3）、箇条書き、番号付きリスト、To-do、引用、コールアウト、コード、区切り線
- **スラッシュコマンド** — `/` でブロックタイプを選択
- **ページ管理** — サイドバーでページの追加・削除・名前変更・ネスト（サブページ）
- **テーマ** — ライト / ダーク切替
- **エクスポート / インポート** — JSON バックアップ
- **レスポンシブ** — Web・スマートフォン両対応

## 技術スタック

- [Next.js 15](https://nextjs.org/)（Static Export）
- React 19 + TypeScript
- Tailwind CSS
- LocalStorage

## ローカル開発

```bash
npm install
npm run dev
```

http://localhost:3000 で開けます。

## GitHub Pages へのデプロイ

1. リポジトリの **Settings → Pages → Build and deployment** で **GitHub Actions** を選択
2. `main` ブランチへ push すると `.github/workflows/deploy.yml` が自動デプロイします
3. 公開 URL: `https://<username>.github.io/test-Notion/`

> `next.config.ts` の `basePath` はリポジトリ名 `test-Notion` に合わせています。リポジトリ名を変更した場合は `basePath` も更新してください。

## 使い方

| 操作 | 説明 |
|------|------|
| `Enter` | 新しいブロックを追加 |
| `Backspace`（空ブロック） | ブロックを削除 |
| `/` | スラッシュメニューを表示 |
| ページアイコンをクリック | アイコンを変更 |
| サイドバー「+ 新規ページ」 | ページを追加 |

## ライセンス

MIT
