import type { Paper, PaperKind } from "./types";

const EUTILS = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils";
const MAX_PAPERS = 5;
const REVIEW_FILTER =
  '(review[pt] OR systematic review[pt] OR meta-analysis[pt])';

async function esearch(term: string): Promise<string[]> {
  const params = new URLSearchParams({
    db: "pubmed",
    term,
    retmax: String(MAX_PAPERS),
    sort: "relevance",
    retmode: "json",
  });
  const res = await fetch(`${EUTILS}/esearch.fcgi?${params}`);
  if (!res.ok) throw new Error(`PubMed esearch failed: ${res.status}`);
  const json = (await res.json()) as { esearchresult?: { idlist?: string[] } };
  return json.esearchresult?.idlist ?? [];
}

function decodeXml(text: string): string {
  return text
    .replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function paperKind(xml: string): PaperKind {
  const types = [...xml.matchAll(/<PublicationType[^>]*>([^<]+)<\/PublicationType>/g)].map(([, t]) => t);
  if (types.includes("Meta-Analysis")) return "meta-analysis";
  if (types.includes("Systematic Review")) return "systematic-review";
  if (types.includes("Review")) return "review";
  return "study";
}

function parseArticle(xml: string): Paper | null {
  const pmid = xml.match(/<PMID[^>]*>(\d+)<\/PMID>/)?.[1];
  const title = xml.match(/<ArticleTitle[^>]*>([\s\S]*?)<\/ArticleTitle>/)?.[1];
  if (!pmid || !title) return null;
  const abstract = [...xml.matchAll(/<AbstractText([^>]*)>([\s\S]*?)<\/AbstractText>/g)]
    .map(([, attrs, body]) => {
      const label = attrs.match(/Label="([^"]+)"/)?.[1];
      return label ? `${label}: ${decodeXml(body)}` : decodeXml(body);
    })
    .join("\n");
  const pubDate = xml.match(/<PubDate>([\s\S]*?)<\/PubDate>/)?.[1] ?? "";
  const year =
    pubDate.match(/<Year>(\d{4})<\/Year>/)?.[1] ??
    pubDate.match(/<MedlineDate>(\d{4})/)?.[1];
  return {
    pmid,
    title: decodeXml(title),
    year,
    kind: paperKind(xml),
    abstract,
    url: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`,
  };
}

async function efetch(ids: string[]): Promise<Paper[]> {
  const params = new URLSearchParams({ db: "pubmed", id: ids.join(","), retmode: "xml" });
  const res = await fetch(`${EUTILS}/efetch.fcgi?${params}`);
  if (!res.ok) throw new Error(`PubMed efetch failed: ${res.status}`);
  const xml = await res.text();
  const papers = xml
    .split("</PubmedArticle>")
    .map(parseArticle)
    .filter((p): p is Paper => p !== null);
  // efetch の返却順は保証されないので、esearch の関連度順に並べ直す
  return ids.flatMap((id) => papers.filter((p) => p.pmid === id));
}

// レビュー・メタ分析を優先し、見つからなければ全論文から探す
export async function searchPubMed(query: string): Promise<Paper[]> {
  let ids = await esearch(`(${query}) AND ${REVIEW_FILTER}`);
  if (ids.length === 0) ids = await esearch(query);
  if (ids.length === 0) return [];
  return efetch(ids);
}
