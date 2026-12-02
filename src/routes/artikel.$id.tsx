import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { AdSlot } from "@/components/ads/AdSlot";
import { ArticleImage } from "@/components/news/ArticleImage";
import { ShareButtons } from "@/components/news/ShareButtons";
import { StoryCard } from "@/components/news/ArticleCards";
import { Button } from "@/components/ui/button";
import { formatStamp } from "@/lib/news/format";
import { articleQuery } from "@/lib/news/queries";
import { getRessort } from "@/lib/news/ressorts";

export const Route = createFileRoute("/artikel/$id")({
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData(articleQuery(params.id));
    if (!data) throw notFound();
    return { title: data.article.title, teaser: data.article.teaser, image: data.article.image };
  },
  head: ({ loaderData, params }) => {
    const url = `https://www.punktplus.eu/artikel/${params.id}`;
    if (!loaderData) {
      return { meta: [{ title: "Meldung nicht verfügbar – Punktplus.eu" }, { name: "robots", content: "noindex" }] };
    }
    const description = loaderData.teaser.slice(0, 160) || "Meldung bei Punktplus.eu – Nachrichten aus Österreich.";
    const meta = [
      { title: `${loaderData.title} – Punktplus.eu` },
      { name: "description", content: description },
      { property: "og:title", content: loaderData.title },
      { property: "og:description", content: description },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: url },
    ];
    if (loaderData.image?.startsWith("https://")) {
      meta.push({ property: "og:image", content: loaderData.image }, { name: "twitter:image", content: loaderData.image });
    }
    return { meta, links: [{ rel: "canonical", href: url }] };
  },
  notFoundComponent: () => (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="headline text-3xl">Diese Meldung ist nicht mehr verfügbar</h1>
      <p className="mt-3 text-muted-foreground">Ältere Meldungen verschwinden, sobald die Redaktionen neue veröffentlichen.</p>
      <Link to="/" className="kicker mt-6 inline-block hover:underline">
        Zur Startseite →
      </Link>
    </div>
  ),
  component: ArticlePage,
});

function ArticlePage() {
  const { id } = Route.useParams();
  const { data } = useSuspenseQuery(articleQuery(id));
  if (!data) return null;
  const { article, related } = data;
  const lead = article.teaser.slice(0, 50);
  const paragraphs = data.text.filter((p) => !lead || !p.startsWith(lead));
  const ressort = getRessort(article.ressort);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-10">
      <article className="mx-auto max-w-3xl">
        {ressort && (
          <Link to="/ressort/$slug" params={{ slug: ressort.slug }} className="kicker hover:underline">
            {ressort.name}
          </Link>
        )}
        <h1 className="headline mt-3 text-4xl md:text-6xl">{article.title}</h1>
        <div className="meta mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 border-y border-border py-3">
          <span className="font-semibold text-foreground">{article.sourceName}</span>
          {article.author && <span>von {article.author}</span>}
          <time dateTime={article.publishedAt}>{formatStamp(article.publishedAt)}</time>
        </div>

        <ArticleImage article={article} eager showCredit className="mt-6" />

        {article.teaser ? (
          <p className="lede mt-8 text-xl first-letter:float-left first-letter:mr-1 first-letter:font-display first-letter:text-6xl first-letter:font-bold first-letter:leading-[0.85] first-letter:text-primary md:text-2xl">
            {article.teaser}
          </p>
        ) : (
          <p className="lede mt-8 text-muted-foreground">Für diese Meldung liegt noch keine Zusammenfassung vor.</p>
        )}

        {paragraphs.length > 0 && (
          <div className="mt-6 space-y-5 text-lg leading-relaxed text-foreground/90">
            {paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        )}

        <p className="meta mt-6 font-semibold text-foreground">Quelle: {article.sourceName}</p>

        <ShareButtons title={article.title} />

        <AdSlot placement="article" className="mt-10" />

        <div className="mt-10 border-l-4 border-primary bg-card p-6">
          <p className="text-sm text-muted-foreground">
            Den vollständigen Artikel hat {article.sourceName} veröffentlicht.
          </p>
          <Button asChild size="lg" className="mt-4 rounded-none">
            <a href={article.link} target="_blank" rel="noreferrer">
              Ganzen Artikel bei {article.sourceName} lesen <ExternalLink />
            </a>
          </Button>
        </div>
      </article>

      <AdSlot placement="feed" className="mx-auto mt-14 max-w-3xl" />

      {related.length > 0 && (
        <section className="mt-14">
          <div className="rule-thick pt-2">
            <h2 className="headline text-2xl">
              Mehr aus {ressort?.name ?? "diesem Ressort"}
              <span className="text-primary">.</span>
            </h2>
          </div>
          <div className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((a) => (
              <StoryCard key={a.id} article={a} size="sm" />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
