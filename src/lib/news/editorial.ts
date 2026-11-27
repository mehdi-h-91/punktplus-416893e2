import { z } from "zod";

export const EDITORIAL_VERSION = 1;
export const EDITORIAL_TEXT_LIMIT = 1400;
export const rewrittenTextSchema = z.object({
  id: z.string(),
  title: z.string().trim().min(8).max(180),
  teaser: z.string().trim().min(30).max(360),
  paragraphs: z.array(z.string().trim().min(20)).min(1).max(5),
});
export type RewrittenText = z.infer<typeof rewrittenTextSchema>;
export type SourceText = { id: string; title: string; teaser: string; paragraphs: string[]; publishedAt: string };

const normalize = (text: string) => text.toLocaleLowerCase("de").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const numbers = (text: string) => text.match(/\d+(?:[.,:/-]\d+)*/g) ?? [];

/** Fail closed: a rejected rewrite is never replaced by the publisher's prose. */
export function validateRewrite(source: SourceText, candidate: unknown): RewrittenText {
  const result = rewrittenTextSchema.parse(candidate);
  if (result.id !== source.id) throw new Error("Article identity changed");
  if (normalize(result.title) === normalize(source.title)) throw new Error("Original headline copied");
  const output = [result.title, result.teaser, ...result.paragraphs].join("\n");
  const original = [source.title, source.teaser, ...source.paragraphs].join("\n");
  if (result.teaser.length + result.paragraphs.join("").length > EDITORIAL_TEXT_LIMIT) {
    throw new Error("Rewrite exceeds 1400 characters");
  }
  const outputNormalized = normalize(output);
  for (const sentence of original.split(/[.!?\n]+/)) {
    const value = normalize(sentence);
    if (value.length >= 40 && outputNormalized.includes(value)) throw new Error("Original sentence copied");
  }
  const originalNumbers = new Set(numbers(`${original}\n${source.publishedAt}`));
  for (const number of numbers(output)) {
    if (!originalNumbers.has(number)) throw new Error(`Unsupported number: ${number}`);
  }
  return result;
}

export function sourceFingerprint(source: Pick<SourceText, "title" | "teaser" | "publishedAt">): string {
  let hash = 2166136261;
  for (const char of `${EDITORIAL_VERSION}|${source.title}|${source.teaser}|${source.publishedAt}`) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  }
  return (hash >>> 0).toString(36);
}