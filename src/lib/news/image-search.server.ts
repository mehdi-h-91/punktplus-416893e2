import { imageSearchQueries } from "./classify";

export interface FoundImage {
  url: string;
  credit: string;
}

const cache = new Map<string, FoundImage | null>();
const COMMONS_API = "https://commons.wikimedia.org/w/api.php";

function normalize(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/ß/g, "ss");
}

function stripHtml(s: string) {
  return s.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}

async function searchCommons(query: string): Promise<FoundImage | null> {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    generator: "search",
    gsrnamespace: "6",
    gsrlimit: "6",
    gsrsearch: `filetype:bitmap ${query}`,
    prop: "imageinfo",
    iiprop: "url|size|extmetadata",
    iiurlwidth: "1000",
    iiextmetadatafilter: "Artist|LicenseShortName",
  });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(`${COMMONS_API}?${params}`, {
      headers: { "User-Agent": "PunktNews/1.0 (Nachrichtenportal; Bildsuche)" },
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            title: string;
            index?: number;
            imageinfo?: Array<{
              thumburl?: string;
              width?: number;
              height?: number;
              extmetadata?: Record<string, { value?: string }>;
            }>;
          }
        >;
      };
    };
    const pages = Object.values(json.query?.pages ?? {}).sort((a, b) => (a.index ?? 0) - (b.index ?? 0));
    const terms = query.split(" ").map(normalize);
    for (const page of pages) {
      const info = page.imageinfo?.[0];
      if (!info?.thumburl || !info.width || !info.height) continue;
      if (info.width < 500 || info.width / info.height < 1.1 || info.width / info.height > 2.4) continue; // landscape photos only
      const title = normalize(page.title);
      if (/logo|wappen|map|karte|flag|flagge|signature|diagram|chart|zeichnung|drawing|painting|gemalde|stamp|briefmarke|\.svg/.test(title)) continue;
      // The file must really be about the article's words, not a loose full-text hit.
      if (!terms.some((t) => t.length >= 3 && title.includes(t))) continue;
      const artist = stripHtml(info.extmetadata?.["Artist"]?.value ?? "") || "Unbekannt";
      const license = stripHtml(info.extmetadata?.["LicenseShortName"]?.value ?? "");
      return {
        url: info.thumburl,
        credit: `Foto: ${artist.slice(0, 60)} / Wikimedia Commons${license ? `, ${license}` : ""}`,
      };
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** Looks for a photo of the people, places or things named in this specific article. */
export async function findMatchingImage(id: string, title: string, teaser: string): Promise<FoundImage | null> {
  if (cache.has(id)) return cache.get(id) ?? null;
  let found: FoundImage | null = null;
  for (const query of imageSearchQueries(title, teaser).slice(0, 3)) {
    found = await searchCommons(query);
    if (found) break;
  }
  if (cache.size > 1500) cache.clear();
  cache.set(id, found);
  return found;
}

export function hasSearched(id: string): boolean {
  return cache.has(id);
}
