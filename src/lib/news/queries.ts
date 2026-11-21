import { queryOptions } from "@tanstack/react-query";
import { getArticle, getNews, getRessortNews } from "./news.functions";
import type { RessortSlug } from "./types";

const STALE = 2 * 60 * 1000;

export const newsQuery = () =>
  queryOptions({ queryKey: ["news"], queryFn: () => getNews(), staleTime: STALE });

export const ressortQuery = (ressort: RessortSlug) =>
  queryOptions({
    queryKey: ["news", "ressort", ressort],
    queryFn: () => getRessortNews({ data: { ressort } }),
    staleTime: STALE,
  });

export const articleQuery = (id: string) =>
  queryOptions({
    queryKey: ["news", "article", id],
    queryFn: () => getArticle({ data: { id } }),
    staleTime: STALE,
  });
