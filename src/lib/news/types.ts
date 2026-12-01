export type RessortSlug =
  | "politik"
  | "oesterreich"
  | "welt"
  | "wirtschaft"
  | "sport"
  | "kultur"
  | "chronik"
  | "wissenschaft"
  | "gesundheit"
  | "digital"
  | "klima"
  | "mobilitaet"
  | "leben";

export type ThemeId =
  | "politik"
  | "welt"
  | "wirtschaft"
  | "fussball"
  | "wintersport"
  | "sport"
  | "kultur"
  | "chronik"
  | "wissenschaft"
  | "gesundheit"
  | "klima"
  | "technik"
  | "verkehr"
  | "oesterreich"
  | "leben";

export interface Article {
  id: string;
  title: string;
  teaser: string;
  /** Rewritten body paragraphs (only for articles published by our editorial pipeline). */
  paragraphs?: string[];
  link: string;
  sourceId: string;
  sourceName: string;
  publishedAt: string;
  ressort: RessortSlug;
  /** Photo from the source, or null when the source has none. */
  image: string | null;
  /** Where `image` came from: the outlet itself, or a photo archive search on the article's terms. */
  imageKind: "source" | "search" | "ai" | null;
  /** Photographer/licence line for archive photos. */
  imageCredit: string | null;
  /** Topic photo matching the text; shown when `image` is null or fails to load. */
  fallbackImage: string;
  author: string | null;
}
