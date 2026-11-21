import type { RessortSlug, ThemeId } from "./types";

/**
 * Keywords match at the start of a word ("impf" matches "Impfung").
 * A leading "=" means the whole word must match exactly ("=ki" does not match "Kind").
 */
const THEME_KEYWORDS: Record<ThemeId, string[]> = {
  wintersport: [
    "ski", "slalom", "riesentorlauf", "abfahrt", "super-g", "skisprung", "skispring", "biathlon",
    "rodel", "snowboard", "langlauf", "shiffrin", "hirscher", "kitzbühel", "schladming",
    "vierschanzen", "nordische kombination", "eishockey", "=kombi",
  ],
  fussball: [
    "fußball", "fussball", "bundesliga", "champions league", "europa league", "conference league",
    "rapid", "sturm graz", "lask", "salzburg-coach", "öfb", "rangnick", "länderspiel", "=tor",
    "=tore", "elfmeter", "stürmer", "goalgetter", "teamchef", "=wm-quali", "=em-quali", "bayern",
    "premier league", "admiral", "=uefa", "=fifa", "=kicker",
  ],
  sport: [
    "sport", "tennis", "formel 1", "formel-1", "=f1", "olympia", "olympisch", "leichtathletik",
    "radrennen", "tour de france", "handball", "basketball", "volleyball", "schwimm", "=nba",
    "=nfl", "=atp", "=wta", "endspiel", "halbfinale", "grand slam", "boxen", "=boxer", "golf", "=match", "=sieg", "meisterschaft", "weltmeister",
  ],
  politik: [
    "regierung", "parlament", "nationalrat", "bundesrat", "minister", "kanzler", "bundeskanzler",
    "partei", "=övp", "=spö", "=fpö", "=neos", "=grüne", "=grünen", "wahl", "koalition", "gesetz",
    "bundespräsident", "van der bellen", "stocker", "babler", "kickl", "meinl-reisinger",
    "landeshauptmann", "landtag", "budget", "opposition", "abgeordnete", "politik",
  ],
  welt: [
    "=usa", "=us", "trump", "ukraine", "russland", "putin", "selenskyj", "israel", "gaza", "hamas",
    "iran", "china", "=eu", "=nato", "=uno", "vereinte nationen", "washington", "moskau", "kiew",
    "brüssel", "nahost", "krieg", "frankreich", "deutschland", "großbritannien", "türkei",
    "syrien", "libanon", "international", "präsident", "diplomat",
  ],
  wirtschaft: [
    "wirtschaft", "inflation", "börse", "unternehmen", "konzern", "=bank", "banken", "arbeitsmarkt",
    "=ams", "arbeitslos", "pleite", "insolvenz", "=preis", "preise", "umsatz", "steuer", "gewinn",
    "aktie", "zinsen", "=ezb", "handel", "export", "industrie", "konjunktur", "gehalt", "lohn",
    "pension", "milliard", "million", "=kv", "kollektivvertrag", "=wifo", "investor", "firma",
  ],
  kultur: [
    "kultur", "=oper", "opern", "staatsoper", "theater", "burgtheater", "=film", "filme", "kino",
    "musik", "konzert", "=buch", "bücher", "roman", "museum", "ausstellung", "festival", "kunst",
    "künstler", "album", "sänger", "regisseur", "schauspiel", "salzburger festspiele", "literatur",
    "song contest", "orchester", "philharmoniker", "serie", "netflix",
  ],
  chronik: [
    "polizei", "unfall", "festnahme", "festgenommen", "prozess", "gericht", "verletzt", "=tot",
    "=tote", "getötet", "mord", "brand", "feuerwehr", "=raub", "überfall", "täter", "opfer",
    "ermittl", "=haft", "urteil", "angeklagt", "verdächtig", "einbruch", "messer", "leiche",
    "staatsanwalt", "betrug", "missbrauch", "freigesprochen", "lawine", "absturz", "vermisst",
  ],
  wissenschaft: [
    "studie", "forschung", "forscher", "wissenschaft", "universität", "=uni", "weltraum", "=nasa",
    "=esa", "astronom", "physik", "biolog", "archäolog", "entdeckt", "=dna", "evolution",
  ],
  gesundheit: [
    "gesundheit", "spital", "krankenhaus", "=arzt", "ärzt", "patient", "virus", "grippe", "impf",
    "krebs", "medizin", "pflege", "kranken", "therapie", "medikament", "corona", "covid",
    "ambulanz", "psychiatrie",
  ],
  klima: [
    "klima", "umwelt", "gletscher", "hitze", "unwetter", "hochwasser", "=cop", "=cop31",
    "emission", "erderwärmung", "naturschutz", "artenschutz", "dürre", "co2", "energiewende",
    "wetter", "sturm", "schneefall",
  ],
  technik: [
    "=ki", "künstliche intelligenz", "digital", "internet", "=app", "apps", "software", "apple",
    "google", "microsoft", "handy", "smartphone", "cyber", "hacker", "technolog", "computer",
    "chatgpt", "openai", "roboter", "daten", "online", "social media", "tiktok", "meta",
  ],
  verkehr: [
    "verkehr", "=stau", "=öbb", "=zug", "züge", "bahn", "autobahn", "straße", "flug", "flughafen",
    "=aua", "asfinag", "=lkw", "pendler", "öffi", "=bus", "=auto", "autos", "e-auto", "vignette",
  ],
  leben: [
    "rezept", "kochen", "essen", "restaurant", "kaffee", "wein", "reise", "urlaub", "mode",
    "familie", "liebe", "beziehung", "promi", "royals", "prinz", "prinzessin", "hochzeit",
    "wohnen", "garten", "haustier", "=hund", "=katze", "lifestyle", "advent", "weihnacht",
    "christkindl", "beauty", "fitness", "ernährung", "single", "partnersuche", "horoskop",
  ],
  oesterreich: [
    "österreich", "=wien", "wiener", "niederösterreich", "oberösterreich", "steiermark",
    "kärnten", "tirol", "vorarlberg", "burgenland", "salzburg", "graz", "linz", "innsbruck",
    "klagenfurt", "=bregenz", "=st. pölten",
  ],
};

export const THEME_IMAGES: Record<ThemeId, string> = {
  politik: "/images/themen/politik.jpg",
  welt: "/images/themen/welt.jpg",
  wirtschaft: "/images/themen/wirtschaft.jpg",
  fussball: "/images/themen/fussball.jpg",
  wintersport: "/images/themen/wintersport.jpg",
  sport: "/images/themen/sport.jpg",
  kultur: "/images/themen/kultur.jpg",
  chronik: "/images/themen/chronik.jpg",
  wissenschaft: "/images/themen/wissenschaft.jpg",
  gesundheit: "/images/themen/gesundheit.jpg",
  klima: "/images/themen/klima.jpg",
  technik: "/images/themen/technik.jpg",
  verkehr: "/images/themen/verkehr.jpg",
  oesterreich: "/images/themen/oesterreich.jpg",
  leben: "/images/themen/leben.jpg",
};

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const THEME_PATTERNS = (Object.keys(THEME_KEYWORDS) as ThemeId[]).map((theme) => {
  const parts = THEME_KEYWORDS[theme].map((kw) => {
    const exact = kw.startsWith("=");
    const word = escapeRegExp(exact ? kw.slice(1) : kw);
    return exact ? `${word}(?![\\p{L}\\p{N}])` : word;
  });
  return { theme, regex: new RegExp(`(?<![\\p{L}\\p{N}])(?:${parts.join("|")})`, "giu") };
});

/** Counts keyword hits per theme; the title counts double. */
export function scoreThemes(title: string, body = "", category = ""): Map<ThemeId, number> {
  const scores = new Map<ThemeId, number>();
  const texts: Array<[string, number]> = [
    [title, 2],
    [body, 1],
    [category, 3],
  ];
  for (const { theme, regex } of THEME_PATTERNS) {
    let total = 0;
    for (const [text, weight] of texts) {
      if (!text) continue;
      const hits = text.match(regex);
      if (hits) total += hits.length * weight;
    }
    if (total > 0) scores.set(theme, total);
  }
  return scores;
}

/** Maps a source's own section label (e.g. "Ausland", "Chronik/Welt") to a Punkt ressort. */
export function ressortFromCategory(category: string): RessortSlug | null {
  const c = category.toLowerCase();
  if (!c) return null;
  if (/sport|fußball|fussball|ski/.test(c)) return "sport";
  if (/wirtschaft|finanz|börse|economy|karriere|immobilien/.test(c)) return "wirtschaft";
  if (/gesundheit|medizin/.test(c)) return "gesundheit";
  if (/umwelt|klima|wetter/.test(c)) return "klima";
  if (/science|wissen|forschung|bildung/.test(c)) return "wissenschaft";
  if (/(^|\W)(it|tech|digital|web|netzpolitik|games)(\W|$)|technik|digital/.test(c)) return "digital";
  if (/motor|mobilität|auto|verkehr/.test(c)) return "mobilitaet";
  if (/leben|lifestyle|reise|genuss|stars|society|familie|liebe|wohnen/.test(c)) return "leben";
  if (/kultur|kunst|musik|film|bühne|medien|buch/.test(c)) return "kultur";
  if (/ausland|welt|international/.test(c)) return "welt";
  if (/chronik|panorama|blaulicht/.test(c)) return "chronik";
  if (/inland|innenpolitik|politik/.test(c)) return "politik";
  if (/österreich|wien|steiermark|kärnten|salzburg|tirol|bundesl|graz|regional/.test(c)) return "oesterreich";
  return null;
}

const THEME_TO_RESSORT: Record<ThemeId, RessortSlug> = {
  politik: "politik",
  oesterreich: "oesterreich",
  welt: "welt",
  wirtschaft: "wirtschaft",
  fussball: "sport",
  wintersport: "sport",
  sport: "sport",
  kultur: "kultur",
  chronik: "chronik",
  wissenschaft: "wissenschaft",
  gesundheit: "gesundheit",
  klima: "klima",
  technik: "digital",
  verkehr: "mobilitaet",
  leben: "leben",
};

function topTheme(scores: Map<ThemeId, number>, allowed?: ThemeId[]): ThemeId | null {
  let best: ThemeId | null = null;
  let bestScore = 0;
  for (const [theme, score] of scores) {
    if (allowed && !allowed.includes(theme)) continue;
    if (score > bestScore) {
      best = theme;
      bestScore = score;
    }
  }
  return best;
}

const RESSORT_THEMES: Record<RessortSlug, ThemeId[]> = {
  politik: ["politik", "oesterreich"],
  oesterreich: ["oesterreich", "politik", "verkehr", "gesundheit", "klima", "chronik", "leben"],
  welt: ["welt", "politik", "klima", "chronik"],
  wirtschaft: ["wirtschaft", "technik", "verkehr", "klima"],
  sport: ["wintersport", "fussball", "sport"],
  kultur: ["kultur"],
  chronik: ["chronik", "verkehr", "klima"],
  wissenschaft: ["wissenschaft", "gesundheit", "klima", "technik"],
  gesundheit: ["gesundheit", "wissenschaft"],
  digital: ["technik"],
  klima: ["klima"],
  mobilitaet: ["verkehr"],
  leben: ["leben", "kultur"],
};

const RESSORT_DEFAULT_THEME: Record<RessortSlug, ThemeId> = {
  politik: "politik",
  oesterreich: "oesterreich",
  welt: "welt",
  wirtschaft: "wirtschaft",
  sport: "sport",
  kultur: "kultur",
  chronik: "chronik",
  wissenschaft: "wissenschaft",
  gesundheit: "gesundheit",
  digital: "technik",
  klima: "klima",
  mobilitaet: "verkehr",
  leben: "leben",
};

export interface Classification {
  ressort: RessortSlug;
  theme: ThemeId;
  fallbackImage: string;
}

/** Decides an article's section and the topic photo that best matches its text. */
export function classifyArticle(title: string, body = "", category = ""): Classification {
  const scores = scoreThemes(title, body, category);
  let ressort = ressortFromCategory(category);
  const welt = scores.get("welt") ?? 0;
  const at = (scores.get("oesterreich") ?? 0) + (scores.get("politik") ?? 0) / 2;

  if (!ressort) {
    const theme = topTheme(scores);
    ressort = theme ? THEME_TO_RESSORT[theme] : "oesterreich";
    // Political stories without a clear Austrian reference belong to "Welt".
    if (ressort === "politik" && welt > at) ressort = "welt";
  } else if (ressort === "politik" && welt > at) {
    ressort = "welt";
  }

  const theme = topTheme(scores, RESSORT_THEMES[ressort]) ?? RESSORT_DEFAULT_THEME[ressort];
  return { ressort, theme, fallbackImage: THEME_IMAGES[theme] };
}

const GERMAN_STOPWORDS = new Set(
  (
    "der die das den dem des ein eine einer eines einem einen und oder aber doch noch nicht kein keine " +
    "mit von vom zum zur zu im in ins am an auf aus bei bis für fur gegen nach über unter vor hinter neben " +
    "ist sind war waren wird werden wurde wurden hat haben hatte soll sollen will wollen kann können muss " +
    "müssen darf mehr weniger sehr auch nur schon jetzt immer wieder neue neuer neues erste ersten letzte " +
    "wie was wer wo warum weil dass als wenn ob so um sich ihr ihre sein seine man es er sie wir uns " +
    "jahr jahre jahren tag tage woche monat prozent euro millionen milliarden mann frau leute menschen " +
    "heute morgen gestern live ticker video bilder fotos analyse kommentar interview update eilmeldung " +
    "österreich österreicher österreichs wien wiener land bund regierung neu alle viele zwei drei ab " +
    "tausende hunderte dutzende tod tote toten angriff bericht berichte erneut ex fall streit " +
    "övp spö fpö neos grüne grünen eu kpö partei chef chefin gratulation " +
    "fordert sagt warnt kritisiert bringt gibt geht kommt macht steht startet zeigt sorgt plant"
  ).split(" "),
);

const ABSTRACT_SUFFIX = /(ung|heit|keit|schaft|tion|tät|nis|ismus|ität|ment|ieren|lich|isch)$/i;

/**
 * Builds photo-archive search queries from an article's own words: names and distinctive
 * nouns from the title first, strongest combination first.
 */
export function imageSearchQueries(title: string, teaser = ""): string[] {
  const words = title
    .replace(/[„“”"«»‚‘’:;,.!?()[\]–—|/]+/g, " ")
    .split(/\s+/)
    .map((w) => w.replace(/^[-']+|[-']+$/g, "").replace(/-(Chef|Chefin)$/i, ""))
    .filter(Boolean);
  const teaserLower = teaser.toLowerCase();
  const scored: Array<{ word: string; score: number; index: number }> = [];
  words.forEach((word, index) => {
    const lower = word.toLowerCase();
    if (word.length < 3 || GERMAN_STOPWORDS.has(lower) || /^\d+$/.test(word)) return;
    if (!/^\p{Lu}/u.test(word)) return; // only nouns/names
    let score = 1;
    if (!ABSTRACT_SUFFIX.test(word)) score += 1.5; // names rarely end like abstract nouns
    if (/^\p{Lu}{2,}$/u.test(word)) score += 1; // acronyms like ÖBB, COP31
    if (teaserLower.includes(lower)) score += 1;
    if (word.length >= 6) score += 0.5;
    scored.push({ word, score, index });
  });
  const unique = scored.filter((s, i) => scored.findIndex((o) => o.word.toLowerCase() === s.word.toLowerCase()) === i);
  const best = [...unique].sort((a, b) => b.score - a.score || a.index - b.index).slice(0, 3);
  const inOrder = [...best].sort((a, b) => a.index - b.index).map((b) => b.word);
  const queries: string[] = [];
  if (inOrder.length >= 2) {
    const topTwo = [...best].slice(0, 2).sort((a, b) => a.index - b.index).map((b) => b.word);
    queries.push(topTwo.join(" "));
  }
  const strongest = best[0];
  if (strongest && strongest.score >= 3) queries.push(strongest.word);
  if (inOrder.length >= 3) queries.push(inOrder.join(" "));
  return [...new Set(queries)];
}
