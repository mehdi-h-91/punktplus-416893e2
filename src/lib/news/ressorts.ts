import type { RessortSlug } from "./types";

export interface Ressort {
  slug: RessortSlug;
  name: string;
  description: string;
}

export const RESSORTS: Ressort[] = [
  { slug: "politik", name: "Politik", description: "Regierung, Parlament und Parteien in Österreich" },
  { slug: "oesterreich", name: "Österreich", description: "Bundesländer, Gesellschaft und Regionales" },
  { slug: "welt", name: "Welt", description: "Internationale Politik, Krisen und Konflikte" },
  { slug: "wirtschaft", name: "Wirtschaft", description: "Märkte, Unternehmen, Arbeit und Geld" },
  { slug: "sport", name: "Sport", description: "Fußball, Wintersport und alle anderen Disziplinen" },
  { slug: "kultur", name: "Kultur", description: "Bühne, Film, Musik und Literatur" },
  { slug: "chronik", name: "Chronik", description: "Polizei, Gericht, Unfälle und Unglücke" },
  { slug: "wissenschaft", name: "Wissenschaft", description: "Forschung, Weltraum und Entdeckungen" },
  { slug: "gesundheit", name: "Gesundheit", description: "Medizin, Spitäler und Pflege" },
  { slug: "digital", name: "Digital", description: "Technik, Internet und künstliche Intelligenz" },
  { slug: "klima", name: "Klima", description: "Umwelt, Wetter und Klimawandel" },
  { slug: "mobilitaet", name: "Mobilität", description: "Verkehr, Bahn, Auto und Luftfahrt" },
  { slug: "leben", name: "Leben", description: "Genuss, Reisen, Familie und Gesellschaft" },
];

export const RESSORT_SLUGS = RESSORTS.map((r) => r.slug) as [RessortSlug, ...RessortSlug[]];

export function getRessort(slug: string): Ressort | undefined {
  return RESSORTS.find((r) => r.slug === slug);
}
