import { GatewayError, generateImage, PaymentRequiredError, PermissionDeniedError, RateLimitError } from "@lovable.dev/ai-gateway";
import { classifyArticle } from "./classify";
import type { SourceText } from "./editorial";
import { getAllArticles, loadArticleText } from "./feeds.server";
import { rewriteBatch } from "./rewrite.server";
import type { Article } from "./types";

const BUCKET = "article-images";
/** New stories per run; the scheduled job runs every few minutes. */
const BATCH_SIZE = 4;
/** Stories older than this are not taken over any more. */
const MAX_AGE_MS = 36 * 60 * 60 * 1000;
const MIN_SOURCE_CHARS = 80;

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

/** Photo brief built from our own rewritten text; no real people's likeness, no text or logos. */
export function imagePrompt(title: string, teaser: string): string {
  return [
    "Realistisches, dokumentarisches Pressefoto im Querformat zu folgender Nachricht:",
    `"${title}. ${teaser}"`,
    "Zeige eine passende, glaubwürdige Szene oder einen symbolischen Ort bzw. Gegenstand zum Thema.",
    "Keine erkennbaren Gesichter realer, namentlich genannter Personen, keine Porträts von Politikern oder Prominenten.",
    "Keine Schrift, keine Logos, keine Wasserzeichen, keine Flaggen mit Text. Natürliches Licht, journalistische Bildsprache.",
  ].join(" ");
}

async function createImage(id: string, title: string, teaser: string): Promise<string | null> {
  const result = await generateImage({
    model: "openai/gpt-image-2.5-sunburst",
    prompt: imagePrompt(title, teaser),
    size: "1536x1024",
    quality: "medium",
    output_format: "jpeg",
    output_compression: 82,
  });
  const b64 = result.data?.[0]?.b64_json;
  if (!b64) return null;
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const path = `${id}.jpg`;
  const db = await admin();
  const { error } = await db.storage.from(BUCKET).upload(path, bytes, { contentType: "image/jpeg", upsert: true });
  if (error) throw new Error(`Upload failed: ${error.message}`);
  return path;
}

/** Credit or policy problems stop the whole run instead of failing every story. */
function isStopError(error: unknown) {
  return error instanceof PaymentRequiredError || error instanceof PermissionDeniedError || error instanceof RateLimitError;
}

export interface BatchResult {
  published: number;
  rejected: number;
  images: number;
  stopped: string | null;
}

/** Takes the newest not-yet-handled feed stories, rewrites them, adds an AI photo and publishes them. */
export async function runEditorialBatch(): Promise<BatchResult> {
  const result: BatchResult = { published: 0, rejected: 0, images: 0, stopped: null };
  const db = await admin();
  const now = Date.now();
  const feed = (await getAllArticles()).filter((a) => now - new Date(a.publishedAt).getTime() < MAX_AGE_MS).slice(0, 250);
  if (feed.length === 0) return result;

  const { data: known, error } = await db.from("editorial_articles").select("id").in("id", feed.map((a) => a.id));
  if (error) throw new Error(`Reading known articles failed: ${error.message}`);
  const done = new Set(known.map((r) => r.id));
  const todo = feed.filter((a) => !done.has(a.id)).slice(0, BATCH_SIZE);

  const sources: Array<{ article: Article; source: SourceText }> = [];
  await Promise.all(
    todo.map(async (article) => {
      const paragraphs = article.sourceId === "ots" ? [] : await loadArticleText(article.link);
      sources.push({
        article,
        source: { id: article.id, title: article.title, teaser: article.teaser, paragraphs, publishedAt: article.publishedAt },
      });
    }),
  );

  const rejectRow = (a: Article, reason: string) => ({
    id: a.id, status: "failed", source_id: a.sourceId, source_name: a.sourceName, link: a.link,
    published_at: a.publishedAt, ressort: a.ressort, error: reason.slice(0, 300),
  });

  const usable = sources.filter((s) => s.source.teaser.length + s.source.paragraphs.join("").length >= MIN_SOURCE_CHARS);
  const tooShort = sources.filter((s) => !usable.includes(s));
  if (tooShort.length) {
    await db.from("editorial_articles").upsert(tooShort.map((s) => rejectRow(s.article, "Zu wenig Quelltext")));
    result.rejected += tooShort.length;
  }

  if (usable.length) {
    let rewritten: Awaited<ReturnType<typeof rewriteBatch>> = [];
    try {
      rewritten = await rewriteBatch(usable.map((s) => s.source));
    } catch (err) {
      if (isStopError(err) || err instanceof GatewayError) {
        result.stopped = err instanceof GatewayError ? err.code : "error";
        return result;
      }
      throw err;
    }

    for (const { article } of usable) {
      const text = rewritten.find((r) => r.id === article.id);
      if (!text) {
        await db.from("editorial_articles").upsert(rejectRow(article, "Redaktionelle Prüfung nicht bestanden"));
        result.rejected++;
        continue;
      }
      const body = `${text.teaser} ${text.paragraphs.join(" ")}`;
      const { ressort, fallbackImage } = classifyArticle(text.title, body, "");
      const { error: insertError } = await db.from("editorial_articles").upsert({
        id: article.id, status: "ready", source_id: article.sourceId, source_name: article.sourceName, link: article.link,
        published_at: article.publishedAt, ressort: article.sourceId === "orf" ? article.ressort : ressort,
        title: text.title, teaser: text.teaser, paragraphs: text.paragraphs, fallback_image: fallbackImage, error: null,
      });
      if (insertError) console.error("Saving article failed", article.id, insertError.message);
      else result.published++;
    }
  }

  result.images = await fillMissingImages(BATCH_SIZE, result);
  return result;
}

/** Gives published stories without a photo their own AI photo (new ones first). */
export async function fillMissingImages(limit: number, result?: BatchResult): Promise<number> {
  const db = await admin();
  const { data, error } = await db
    .from("editorial_articles")
    .select("id, title, teaser")
    .eq("status", "ready")
    .is("image_path", null)
    .order("published_at", { ascending: false })
    .limit(limit);
  if (error || !data) return 0;
  let made = 0;
  let stop = false;
  await Promise.all(
    data.map(async (row) => {
      if (stop) return;
      try {
        const path = await createImage(row.id, row.title, row.teaser);
        if (!path) return;
        await db.from("editorial_articles").update({ image_path: path, updated_at: new Date().toISOString() }).eq("id", row.id);
        made++;
      } catch (err) {
        if (isStopError(err)) {
          stop = true;
          if (result) result.stopped = err instanceof GatewayError ? err.code : "error";
        }
        console.error("AI photo failed", row.id, err instanceof GatewayError ? err.code : err);
      }
    }),
  );
  return made;
}

/** Bytes of a stored AI photo, for the site's own image address. */
export async function readImage(id: string): Promise<Blob | null> {
  const db = await admin();
  const { data } = await db.storage.from(BUCKET).download(`${id}.jpg`);
  return data ?? null;
}
