import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getAllArticles, loadArticleText } from "./feeds.server";
import { RESSORT_SLUGS } from "./ressorts";
import type { Article } from "./types";

const ressortSchema = z.enum(RESSORT_SLUGS);

export const getNews = createServerFn({ method: "GET" }).handler(async (): Promise<Article[]> => {
  return getAllArticles();
});

export const getRessortNews = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => z.object({ ressort: ressortSchema }).parse(input))
  .handler(async ({ data }): Promise<Article[]> => {
    const all = await getAllArticles();
    return all.filter((a) => a.ressort === data.ressort).slice(0, 60);
  });

export const getArticle = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => z.object({ id: z.string().min(1).max(40) }).parse(input))
  .handler(async ({ data }): Promise<{ article: Article; related: Article[]; text: string[] } | null> => {
    const all = await getAllArticles();
    const article = all.find((a) => a.id === data.id);
    if (!article) return null;
    const related = all.filter((a) => a.ressort === article.ressort && a.id !== article.id).slice(0, 6);
    const text = article.sourceId === "ots" ? [] : await loadArticleText(article.link);
    return { article, related, text };
  });
