import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { findArticle, listArticles } from "./store.server";
import { RESSORT_SLUGS } from "./ressorts";
import type { Article } from "./types";

const ressortSchema = z.enum(RESSORT_SLUGS);

/** Only rewritten stories with our own text and AI photo are shown. */
export const getNews = createServerFn({ method: "GET" }).handler(async (): Promise<Article[]> => {
  return listArticles(200);
});

export const getRessortNews = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => z.object({ ressort: ressortSchema }).parse(input))
  .handler(async ({ data }): Promise<Article[]> => listArticles(60, data.ressort));

export const getArticle = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => z.object({ id: z.string().min(1).max(40) }).parse(input))
  .handler(async ({ data }): Promise<{ article: Article; related: Article[]; text: string[] } | null> => {
    const article = await findArticle(data.id);
    if (!article) return null;
    const related = (await listArticles(7, article.ressort)).filter((a) => a.id !== article.id).slice(0, 6);
    return { article, related, text: article.paragraphs ?? [] };
  });
