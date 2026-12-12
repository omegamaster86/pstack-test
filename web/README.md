# ホントノ（MVP）

「その健康情報、ほんと？」に PubMed の論文で答え、プロフィールに合わせた落としどころを返すプロトタイプです。仕様は [docs/requirements.md](../docs/requirements.md) にあります。

## 動かし方

```bash
cd web
npm install
cp .env.example .env.local   # ANTHROPIC_API_KEY を書き込む
npm run dev
```

http://localhost:3000 を開き、プロフィールを保存してから質問します。

## 構成

| ファイル | 役割 |
| --- | --- |
| `lib/types.ts` | `Profile` と `CheckResult`（要件定義書 8章のまま）、`Paper` |
| `lib/pubmed.ts` | F3：E-utilities の `esearch` と `efetch`。レビューとメタ分析を優先して上位5件の要旨を取る |
| `lib/claude.ts` | F3・F4：質問を英語の検索語にし、要旨とプロフィールから格付けと回答を作る（`claude-sonnet-5-5`） |
| `app/api/check/route.ts` | F4：`POST /api/check`。入力を検証し、検索と格付けをつなぐ |
| `app/page.tsx` | F1・F2・F5：プロフィール（localStorage）、質問、結果、免責表示 |

論文へのリンクはモデルに書かせず、取得した論文のうちモデルが根拠に挙げた PMID から組み立てます。論文が1件も見つからないときは Claude を呼ばずに「根拠が見つからなかった」と返します。

## 確認用スクリプト

```bash
node scripts/check-pubmed.ts
```

デモ用の3つの質問に相当する検索語で PubMed を引き、論文が返ることを確かめます（API キー不要）。
