import { createFileRoute, Link } from "@tanstack/react-router";
import { Fragment } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { LatestList, LeadStory, SectionHeading, StoryCard } from "@/components/news/ArticleCards";
import { ShareButtons } from "@/components/news/ShareButtons";
import { AdSlot } from "@/components/ads/AdSlot";
import { newsQuery } from "@/lib/news/queries";
import { RESSORTS } from "@/lib/news/ressorts";
import type { Article } from "@/lib/news/types";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Punktplus.eu – Nachrichten aus Österreich, auf den Punkt" },
      {
        name: "description",
        content:
          "Aktuelle Nachrichten von ORF, Der Standard, Die Presse, Kurier, Kleine Zeitung, Salzburger Nachrichten und APA-OTS auf einen Blick.",
      },
      { property: "og:title", content: "Punktplus.eu – Nachrichten aus Österreich" },
      { property: "og:description", content: "Die wichtigsten Meldungen österreichischer Medien auf einen Blick." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: "https://www.punktplus.eu/" },
    ],
    links: [{ rel: "canonical", href: "https://www.punktplus.eu/" }],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(newsQuery()),
  component: HomePage,
});

function pickTop(articles: Article[]) {
  const withPhoto = articles.filter((a) => a.imageKind === "source" && a.sourceId !== "ots" && a.teaser.length > 40);
  const lead = withPhoto[0] ?? articles[0];
  const second = withPhoto.filter((a) => a.id !== lead?.id && a.ressort !== lead?.ressort).slice(0, 4);
  return { lead, second };
}

function Ticker({ articles }: { articles: Article[] }) {
  if (articles.length === 0) return null;
  const items = [...articles, ...articles];
  return (
    <div className="border-b border-border bg-card">
      <div className="mx-auto flex max-w-7xl items-center gap-4 overflow-hidden px-4">
        <span className="kicker shrink-0 py-2">Zuletzt</span>
        <div className="overflow-hidden">
          <div className="ticker-track flex w-max gap-10 py-2">
            {items.map((a, i) => (
              <Link key={`${a.id}-${i}`} to="/artikel/$id" params={{ id: a.id }} className="whitespace-nowrap text-sm hover:text-primary">
                <span className="font-semibold">{a.sourceName}:</span> {a.title}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function HomePage() {
  const { data: articles } = useSuspenseQuery(newsQuery());

  if (articles.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="headline text-3xl">Gerade keine Meldungen verfügbar</h1>
        <p className="mt-3 text-muted-foreground">Die Redaktionen antworten im Moment nicht. Bitte in wenigen Minuten neu laden.</p>
      </div>
    );
  }

  const { lead, second } = pickTop(articles);
  const shown = new Set([lead?.id, ...second.map((a) => a.id)]);
  const latest = articles.filter((a) => !shown.has(a.id)).slice(0, 12);

  return (
    <>
      <Ticker articles={articles.slice(0, 12)} />
      <div className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-2.5">
          <ShareButtons compact title="Punktplus.eu – Nachrichten aus Österreich" />
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 pt-8">
        <AdSlot placement="top" className="mb-8" />
        <h1 className="sr-only">Punktplus.eu – aktuelle Nachrichten aus Österreich</h1>
        <section className="grid gap-5 md:grid-cols-3">
          <div className="md:col-span-2">{lead && <LeadStory article={lead} />}</div>
          {second.map((a) => (
            <StoryCard key={a.id} article={a} />
          ))}
        </section>
        {RESSORTS.filter((r) => articles.some((a) => a.ressort === r.slug && !shown.has(a.id))).map((r, index) => {
          const items = articles.filter((a) => a.ressort === r.slug && !shown.has(a.id)).slice(0, 4);
          return (
            <Fragment key={r.slug}>
              {index > 0 && index % 3 === 0 && <AdSlot placement="feed" className="mt-14" />}
              <section className="mt-14">
                <SectionHeading title={r.name} to={r.slug} />
                <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {items.map((a) => (
                    <StoryCard key={a.id} article={a} size="sm" />
                  ))}
                </div>
              </section>
            </Fragment>
          );
        })}
        <section className="mt-12 grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <SectionHeading title="Neueste Meldungen" />
            <LatestList articles={latest} />
          </div>
          <AdSlot placement="sidebar" />
        </section>
      </div>
    </>
  );
}
