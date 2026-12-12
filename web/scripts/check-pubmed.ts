// PubMed 検索がデモ用の3つの質問で実際に論文を返すかを確かめる
// 実行: node scripts/check-pubmed.ts
import { searchPubMed } from "../lib/pubmed.ts";

const DEMO_QUERIES = [
  "\"organic food\" AND health",
  "\"processed meat\" AND (cancer OR mortality)",
  "\"alkaline water\" AND (aging OR health)",
];

let failed = false;
for (const q of DEMO_QUERIES) {
  const papers = await searchPubMed(q);
  console.log(`\n# ${q} -> ${papers.length} papers`);
  for (const p of papers) console.log(`- [${p.year ?? "?"}] ${p.title} (${p.url}) abstract=${p.abstract.length} chars`);
  if (papers.length === 0) failed = true;
}
process.exit(failed ? 1 : 0);
