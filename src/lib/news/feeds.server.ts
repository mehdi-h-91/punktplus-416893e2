import { XMLParser } from "fast-xml-parser";
import { classifyArticle } from "./classify";
import { findMatchingImage, hasSearched } from "./image-search.server";
import { SOURCES, type NewsSource } from "./sources";
import type { Article } from "./types";

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36 PunktNews/1.0";
const CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_ITEMS_PER_SOURCE = 30;
const MAX_ENRICH_PER_REFRESH = 60;

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  removeNSPrefix: true,
  textNodeName: "#text",
  isArray: (name) => ["item", "entry", "content", "thumbnail", "enclosure", "category", "group"].includes(name),
});

type Node = Record<string, unknown>;

function text(value: unknown): string {
  if (value == null) return "";
  if (typeof value === "string" || typeof value === "number") return String(value);
  if (Array.isArray(value)) return text(value[0]);
  if (typeof value === "object") return text((value as Node)["#text"]);
  return "";
}

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—",
  bdquo: "„", ldquo: "“", rdquo: "”", lsquo: "‘", rsquo: "’", sbquo: "‚", hellip: "…",
  auml: "ä", ouml: "ö", uuml: "ü", Auml: "Ä", Ouml: "Ö", Uuml: "Ü", szlig: "ß", euro: "€",
  eacute: "é", egrave: "è", laquo: "«", raquo: "»", shy: "",
};

export function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, code: string) => {
    if (code[0] === "#") {
      const n = code[1]?.toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : m;
    }
    return NAMED_ENTITIES[code] ?? m;
  });
}

export function cleanText(raw: string): string {
  let s = decodeEntities(raw);
  s = s.replace(/<[^>]*>/g, " ");
  s = decodeEntities(s);
  return s.replace(/\s+/g, " ").trim();
}

/** Stable short id for an article link (FNV-1a). */
export function articleId(link: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < link.length; i++) {
    h ^= link.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  let h2 = 0x13579bdf;
  for (let i = link.length - 1; i >= 0; i--) {
    h2 ^= link.charCodeAt(i);
    h2 = Math.imul(h2, 0x01000193);
  }
  return (h >>> 0).toString(36) + (h2 >>> 0).toString(36);
}

function isUsableImage(url: string | null | undefined): url is string {
  if (!url || !/^https?:\/\//i.test(url)) return false;
  return !/fallback|placeholder|logo|default-share|og-default|\.svg(\?|$)/i.test(url);
}

function pickImage(item: Node, rawDescription: string): string | null {
  const candidates: Array<{ url: string; width: number }> = [];
  const collect = (list: unknown) => {
    if (!Array.isArray(list)) return;
    for (const entry of list) {
      if (!entry || typeof entry !== "object") continue;
      const e = entry as Node;
      const url = text(e["@_url"]);
      const type = text(e["@_type"]);
      const medium = text(e["@_medium"]);
      if (!url || (type && !type.startsWith("image")) || (medium && medium !== "image")) continue;
      candidates.push({ url, width: Number(text(e["@_width"])) || 600 });
    }
  };
  collect(item["content"]);
  collect(item["enclosure"]);
  collect(item["thumbnail"]);
  const groups = item["group"];
  if (Array.isArray(groups)) for (const g of groups) if (g && typeof g === "object") collect((g as Node)["content"]);

  const imgInDescription = decodeEntities(rawDescription).match(/<img[^>]+src=["']([^"']+)["']/i)?.[1];
  if (imgInDescription) candidates.push({ url: imgInDescription, width: 150 });

  const usable = candidates.filter((c) => isUsableImage(c.url));
  usable.sort((a, b) => b.width - a.width);
  return usable[0]?.url ?? null;
}

function parseDate(raw: string): Date | null {
  if (!raw) return null;
  const d = new Date(raw.replace(/ Z$/, " GMT"));
  return Number.isNaN(d.getTime()) ? null : d;
}

function parseFeed(xml: string, source: NewsSource): Article[] {
  const doc = parser.parse(xml) as Node;
  const rss = doc["rss"] as Node | undefined;
  const channel = rss?.["channel"] as Node | undefined;
  const rdf = doc["RDF"] as Node | undefined;
  const items = (channel?.["item"] ?? rdf?.["item"] ?? []) as Node[];
  const now = Date.now();
  const articles: Article[] = [];

  for (const item of items.slice(0, MAX_ITEMS_PER_SOURCE * 2)) {
    const link = text(item["link"]).trim() || text(item["guid"]).trim();
    const title = cleanText(text(item["title"]));
    if (!link || !title) continue;
    if (/\/anzeige\/|\/advertorial|\/sponsored/i.test(link)) continue;

    const rawDescription = text(item["description"]) || text(item["abstract"]) || text(item["encoded"]);
    let teaser = cleanText(rawDescription).replace(/^[A-ZÄÖÜa-zäöü .-]+ \(OTS\) - /, "");
    if (teaser.endsWith("....")) teaser = teaser.slice(0, -3);

    const categories = Array.isArray(item["category"]) ? (item["category"] as unknown[]).map(text) : [];
    const category = [text(item["subject"]), ...categories].filter(Boolean).join(" ");

    let date = parseDate(text(item["pubDate"]) || text(item["date"]) || text(item["modified"]));
    if (!date) date = new Date(now);
    if (date.getTime() > now + 60 * 60 * 1000) continue; // scheduled/ads in the future

    const authorRaw = cleanText(text(item["creator"]) || text(item["author"]));
    const author = authorRaw.match(/\(([^)]+)\)/)?.[1] ?? (authorRaw.includes("@") ? null : authorRaw || null);

    const { ressort, fallbackImage } = classifyArticle(title, teaser, category);
    const image = pickImage(item, rawDescription);
    articles.push({
      id: articleId(link),
      title,
      teaser,
      link: link.replace(/\?ref=rss$/, ""),
      sourceId: source.id,
      sourceName: source.name,
      publishedAt: date.toISOString(),
      ressort,
      image,
      imageKind: image ? "source" : null,
      imageCredit: null,
      fallbackImage,
      author: source.id === "ots" ? null : author,
    });
    if (articles.length >= MAX_ITEMS_PER_SOURCE) break;
  }
  return articles;
}

async function fetchWithTimeout(url: string, ms: number): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, {
      headers: { "User-Agent": USER_AGENT, Accept: "application/rss+xml, application/xml, text/xml, text/html, */*" },
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

async function loadSource(source: NewsSource): Promise<Article[]> {
  try {
    const res = await fetchWithTimeout(source.feedUrl, 8000);
    if (!res.ok) {
      console.error(`Feed ${source.id} failed [${res.status}]`);
      return [];
    }
    return parseFeed(await res.text(), source);
  } catch (err) {
    console.error(`Feed ${source.id} error`, err);
    return [];
  }
}

interface PageMeta {
  image: string | null;
  description: string | null;
}
const pageMetaCache = new Map<string, PageMeta>();

function metaContent(html: string, key: string): string | null {
  const re1 = new RegExp(`<meta[^>]+(?:property|name)=["']${key}["'][^>]*content=["']([^"']+)["']`, "i");
  const re2 = new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["']${key}["']`, "i");
  return html.match(re1)?.[1] ?? html.match(re2)?.[1] ?? null;
}

/** Share images like ibs.orf.at/news?image=<photo> wrap the real photo in a branded frame; use the photo itself. */
export function unwrapShareImage(url: string): string {
  try {
    const inner = new URL(url).searchParams.get("image");
    if (inner && /^https?:\/\//.test(inner)) return inner;
  } catch {
    // not a valid URL; keep as is
  }
  return url;
}

/** First real paragraph of the article body, used as a short lead when no summary is published. */
function firstParagraph(html: string): string | null {
  const body = html.replace(/<(script|style|nav|header|footer|aside)[\s\S]*?<\/\1>/gi, " ");
  for (const m of body.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)) {
    const t = cleanText(m[1] ?? "");
    if (t.length < 60 || /cookie|javascript|newsletter|abonn|datenschutz|©/i.test(t)) continue;
    return t.length > 420 ? `${t.slice(0, 417).replace(/\s+\S*$/, "")} …` : t;
  }
  return null;
}

export const ARTICLE_TEXT_LIMIT = 1400;

const SKIP_PARAGRAPH =
  /cookie|javascript|newsletter|abonn|datenschutz|©|werbung|anzeige|lesen sie auch|mehr zum thema|jetzt registrieren|einloggen|zustimmen/i;

/** Body paragraphs of the outlet's page, together at most `limit` characters (the last one cut at a word). */
export function articleParagraphs(html: string, limit = ARTICLE_TEXT_LIMIT): string[] {
  const body = html.replace(/<(script|style|nav|header|footer|aside|figure|form)[\s\S]*?<\/\1>/gi, " ");
  const out: string[] = [];
  const seen = new Set<string>();
  let used = 0;
  for (const m of body.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)) {
    const t = cleanText(m[1] ?? "");
    if (t.length < 60 || SKIP_PARAGRAPH.test(t) || seen.has(t)) continue;
    seen.add(t);
    const room = limit - used;
    if (room < 60) break;
    if (t.length <= room) {
      out.push(t);
      used += t.length;
    } else {
      out.push(`${t.slice(0, room - 2).replace(/\s+\S*$/, "")} …`);
      break;
    }
  }
  return out;
}

const articleTextCache = new Map<string, string[]>();

/** Up to 1400 characters of the article's own text, read from the outlet's page when it is opened. */
export async function loadArticleText(link: string): Promise<string[]> {
  const cached = articleTextCache.get(link);
  if (cached) return cached;
  let paragraphs: string[] = [];
  try {
    const res = await fetchWithTimeout(link, 6000);
    if (res.ok) paragraphs = articleParagraphs((await res.text()).slice(0, 400_000));
  } catch {
    // outlet unreachable; the page falls back to the short text
  }
  if (articleTextCache.size > 500) articleTextCache.clear();
  articleTextCache.set(link, paragraphs);
  return paragraphs;
}

/** Reads the preview photo and summary that the article page itself publishes. */
export async function loadPageMeta(link: string): Promise<PageMeta> {
  const cached = pageMetaCache.get(link);
  if (cached) return cached;
  let meta: PageMeta = { image: null, description: null };
  try {
    const res = await fetchWithTimeout(link, 5000);
    if (res.ok) {
      const html = (await res.text()).slice(0, 250_000);
      const rawImage = metaContent(html, "og:image") ?? metaContent(html, "twitter:image");
      const image = rawImage ? unwrapShareImage(decodeEntities(rawImage)) : null;
      const description =
        metaContent(html, "og:description") ?? metaContent(html, "description") ?? firstParagraph(html);
      meta = {
        image: isUsableImage(image) ? image : null,
        description: description ? cleanText(description) : null,
      };
    }
  } catch {
    // keep empty meta; the topic photo is used instead
  }
  if (pageMetaCache.size > 800) pageMetaCache.clear();
  pageMetaCache.set(link, meta);
  return meta;
}

async function enrich(articles: Article[]): Promise<void> {
  const needs = articles
    .filter((a) => !a.image || a.teaser.length < 40)
    .filter((a) => a.sourceId !== "ots" || !a.teaser)
    .slice(0, MAX_ENRICH_PER_REFRESH);
  await Promise.all(
    needs.map(async (a) => {
      const meta = await loadPageMeta(a.link);
      if (!a.image && meta.image) {
        a.image = meta.image;
        a.imageKind = "source";
      }
      if (a.teaser.length < 40 && meta.description) {
        a.teaser = meta.description;
        const { ressort, fallbackImage } = classifyArticle(a.title, a.teaser, "");
        a.fallbackImage = fallbackImage;
        if (a.sourceId !== "orf") a.ressort = ressort;
      }
    }),
  );
}

const MAX_IMAGE_SEARCH_PER_REFRESH = 24;

/** For articles still without a photo, search a photo archive for the article's own names and terms. */
async function searchMissingImages(articles: Article[]): Promise<void> {
  const missing = articles.filter((a) => !a.image);
  const fresh = missing.filter((a) => !hasSearched(a.id)).slice(0, MAX_IMAGE_SEARCH_PER_REFRESH);
  const todo = [...missing.filter((a) => hasSearched(a.id)), ...fresh];
  // Run in small batches to stay polite to the archive.
  for (let i = 0; i < todo.length; i += 8) {
    await Promise.all(
      todo.slice(i, i + 8).map(async (a) => {
        const found = await findMatchingImage(a.id, a.title, a.teaser);
        if (found) {
          a.image = found.url;
          a.imageKind = "search";
          a.imageCredit = found.credit;
        }
      }),
    );
  }
}

let cache: { at: number; articles: Article[] } | null = null;
let inflight: Promise<Article[]> | null = null;

async function refresh(): Promise<Article[]> {
  const results = await Promise.all(SOURCES.map(loadSource));
  const seen = new Set<string>();
  const all = results
    .flat()
    .filter((a) => {
      const key = a.title.toLowerCase();
      if (seen.has(a.id) || seen.has(key)) return false;
      seen.add(a.id);
      seen.add(key);
      return true;
    })
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  await enrich(all);
  await searchMissingImages(all);
  return all;
}

export async function getAllArticles(): Promise<Article[]> {
  if (cache && Date.now() - cache.at < CACHE_TTL_MS) return cache.articles;
  if (!inflight) {
    inflight = refresh()
      .then((articles) => {
        if (articles.length > 0 || !cache) cache = { at: Date.now(), articles };
        return cache.articles;
      })
      .finally(() => {
        inflight = null;
      });
  }
  return inflight;
}
