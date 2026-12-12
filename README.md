# pstack-test

チームで Cursor を使いながら開発するためのリポジトリです。アプリケーションコードはまだ含まれていません。このリポジトリをクローンして Cursor で開くだけで、**pstack** プラグイン（`/poteto-mode` など）が利用できるように設定されています。

## リポジトリの目的

- 全メンバーが同じエージェントワークフロー（pstack）で作業できること
- ブランチとプルリクエストによる協調開発の土台を用意すること

## セットアップ（初回）

1. リポジトリをクローンします。

   ```bash
   git clone https://github.com/omegamaster86/pstack-test.git
   cd pstack-test
   ```

2. **Cursor** でこのフォルダをワークスペースとして開きます。
3. 初回オープン時、ワークスペースフックが `vendor/pstack` をプラグインとして登録します（数秒かかる場合があります）。ウィンドウを再読み込みしたあと、**Customize** で pstack のスキルやエージェントが表示されることを確認してください。
4. 任意: Cursor で `/setup-pstack` を実行し、このリポジトリ用のモデル設定を行います（初回のみ推奨）。

グローバルに `/add-plugin pstack` を実行する必要は **ありません**。プラグインはリポジトリに同梱されています。

### pstack の主な使い方

| コマンド | 用途 |
| --- | --- |
| `/setup-pstack` | pstack が使うモデルロールを設定 |
| `/poteto-mode` | 本格的な実装・調査・レビューなど、厳密なエンジニアリング作業の入口 |
| `/poteto-help` | どのスキル・プレイブックを使うべきか迷ったとき |

詳細は [vendor/pstack/README.md](./vendor/pstack/README.md)（英語・上流そのまま）および [pstack ガイド](./vendor/pstack/docs/guide/README.md)を参照してください。

**ヒント:** `/` メニューから `/poteto-mode` を選び、タスクを書いて **Alt+Enter**（Mac は **Option+Enter**）で送信すると、カスタムモードとして複数ターン有効になります。

## pstack の同梱方法（このリポジトリの方針）

| 項目 | 内容 |
| --- | --- |
| 配置 | `vendor/pstack/`（上流の完全コピー） |
| 自動読み込み | `.cursor/hooks.json` の `workspaceOpen` → `scripts/cursor-workspace-open-plugins.sh` |
| 有効化 | `.cursor/settings.json` で `plugins.pstack.enabled: true` |
| 上流情報 | [vendor/pstack/UPSTREAM.md](./vendor/pstack/UPSTREAM.md) |

チーム向けマーケットプレイス形式のマニフェストは [.cursor-plugin/marketplace.json](./.cursor-plugin/marketplace.json) にあります（ダッシュボードからインポートする場合の参照用）。通常の開発では上記の vendoring + フックで十分です。

## pstack の更新

上流は [cursor/plugins](https://github.com/cursor/plugins) の `pstack/` です。

```bash
# main の最新
./scripts/update-pstack.sh

# 特定のコミット
./scripts/update-pstack.sh <COMMIT_SHA>
```

更新後は差分を確認し、PR でマージしてください。CI がスキルの frontmatter を検証します。

## 画面の動作確認（Playwright CLI）

ブラウザでの動作確認には [Playwright CLI](https://github.com/microsoft/playwright-cli)（`@playwright/cli`）を使います。CLI は `web/` の devDependency に入っていて、エージェント向けのスキルは [.claude/skills/playwright-cli/](./.claude/skills/playwright-cli/SKILL.md) にあります。

```bash
cd web
npm install
npm run dev
```

別のターミナルで、次のように操作します。

```bash
cd web
npx playwright-cli open http://localhost:3000
```

- エージェントには「playwright-cli スキルで動作確認して」と頼めば、スキルの手順どおりに操作します。
- API の応答の差し替え（モック）は `npx playwright-cli route` で行えます。詳しくはスキルの `references/request-mocking.md` を見てください。
- スナップショットやログは `.playwright-cli/` に出力されます。認証情報が含まれることがあるので、`.gitignore` で除外しています。
- スキルを CLI の新しいバージョンに合わせるときは、CLI を上げたあとにリポジトリのルートで `web/node_modules/.bin/playwright-cli install --skills` を実行し、差分を PR にしてください。

## ブランチと PR（概要）

- `main` は保護されている想定です（リポジトリ設定は管理者が行います）。
- 作業は **feature ブランチ** から PR を出します。命名例: `cursor/機能の説明-1ea7` またはチーム合意の prefix。
- レビュー承認後に `main` へマージします。

詳細は [CONTRIBUTING.md](./CONTRIBUTING.md) を参照してください。

## ライセンス

このリポジトリのチーム用ファイル（README、CONTRIBUTING、スクリプトなど）はリポジトリオーナーのものです。**pstack** 本体は MIT ライセンス（`vendor/pstack/LICENSE`）に従います。