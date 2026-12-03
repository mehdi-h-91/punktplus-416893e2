import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { RESSORT_SLUGS } from "./ressorts";
import type { Article, RessortSlug } from "./types";
import { getAllArticles, loadPageMeta } from "./feeds.server";

type Row = Database["public"]["Tables"]["editorial_articles"]["Row"];
const COLUMNS = "id, source_id, source_name, link, published_at, ressort, title, teaser, paragraphs, image_path, fallback_image";

/** Read-only client for finished articles (RLS lets visitors see only status = 'ready'). */
function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

/** Path of the article's AI photo on this site. */
export function imageUrl(id: string): string {
  return `/bild/${id}`;
}

function toArticle(row: Pick<Row, "id" | "source_id" | "source_name" | "link" | "published_at" | "ressort" | "title" | "teaser" | "paragraphs" | "image_path" | "fallback_image">): Article {
  const ressort = (RESSORT_SLUGS as readonly string[]).includes(row.ressort) ? (row.ressort as RessortSlug) : "oesterreich";
  return {
    id: row.id,
    title: row.title,
    teaser: row.teaser,
    paragraphs: row.paragraphs,
    link: row.link,
    sourceId: row.source_id,
    sourceName: row.source_name,
    publishedAt: row.published_at,
    ressort,
    image: row.image_path ? imageUrl(row.id) : null,
    imageKind: row.image_path ? "ai" : null,
    imageCredit: "KI-generiertes Symbolbild",
    fallbackImage: row.fallback_image,
    author: null,
  };
}

export async function listArticles(limit: number, ressort?: RessortSlug): Promise<Article[]> {
  let query = publicClient().from("editorial_articles").select(COLUMNS).eq("status", "ready");
  if (ressort) query = query.eq("ressort", ressort);
  const { data, error } = await query.order("published_at", { ascending: false }).limit(limit);
  if (error) {
    console.error("Reading articles failed", error.message);
    return [];
  }
  return withSourcePhotos(data.map(toArticle));
}

/** Prefer the outlet's own photo from the (cached) feed; the AI photo stays as fallback. */
async function withSourcePhotos(list: Article[]): Promise<Article[]> {
  let feed: Article[] = [];
  try { feed = await getAllArticles(); } catch { return list; }
  const byId = new Map(feed.map((a) => [a.id, a]));
  return Promise.all(list.map(async (a) => {
    const f = byId.get(a.id);
    if (f?.image) return { ...a, image: f.image, imageKind: f.imageKind, imageCredit: f.imageCredit ?? a.sourceName };
    if (a.image) return a;
    // Not (or no longer) photographed in the feed: read the outlet page's own share photo (cached).
    const meta = await loadPageMeta(a.link).catch(() => null);
    return meta?.image ? { ...a, image: meta.image, imageKind: "source" as const, imageCredit: a.sourceName } : a;
  }));
}

export async function findArticle(id: string): Promise<Article | null> {
  const { data, error } = await publicClient().from("editorial_articles").select(COLUMNS).eq("id", id).eq("status", "ready").maybeSingle();
  if (error) console.error("Reading article failed", error.message);
  return data ? (await withSourcePhotos([toArticle(data)]))[0]! : null;
}
