export interface NewsSource {
  id: string;
  name: string;
  feedUrl: string;
  homepage: string;
  description: string;
}

export const SOURCES: NewsSource[] = [
  {
    id: "orf",
    name: "ORF",
    feedUrl: "https://rss.orf.at/news.xml",
    homepage: "https://orf.at",
    description: "Österreichischer Rundfunk – news.ORF.at",
  },
  {
    id: "standard",
    name: "Der Standard",
    feedUrl: "https://www.derstandard.at/rss",
    homepage: "https://www.derstandard.at",
    description: "Liberale Tageszeitung aus Wien",
  },
  {
    id: "presse",
    name: "Die Presse",
    feedUrl: "https://www.diepresse.com/rss",
    homepage: "https://www.diepresse.com",
    description: "Bürgerlich-liberale Qualitätszeitung",
  },
  {
    id: "kurier",
    name: "Kurier",
    feedUrl: "https://kurier.at/xml/rss",
    homepage: "https://kurier.at",
    description: "Tageszeitung aus Wien",
  },
  {
    id: "kleine",
    name: "Kleine Zeitung",
    feedUrl: "https://www.kleinezeitung.at/rss/hp_stmk",
    homepage: "https://www.kleinezeitung.at",
    description: "Regionalzeitung für Steiermark und Kärnten",
  },
  {
    id: "sn",
    name: "Salzburger Nachrichten",
    feedUrl: "https://www.sn.at/xml/rss",
    homepage: "https://www.sn.at",
    description: "Unabhängige Tageszeitung aus Salzburg",
  },
  {
    id: "ots",
    name: "APA-OTS",
    feedUrl: "https://www.ots.at/rss/index",
    homepage: "https://www.ots.at",
    description: "Originaltext-Service der Austria Presse Agentur",
  },
];

export function getSource(id: string): NewsSource | undefined {
  return SOURCES.find((s) => s.id === id);
}
