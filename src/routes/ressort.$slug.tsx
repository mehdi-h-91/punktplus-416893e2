import { createFileRoute, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { LeadStory, StoryCard, StoryRow } from "@/components/news/ArticleCards";
import { ShareButtons } from "@/components/news/ShareButtons";
import { AdSlot } from "@/components/ads/AdSlot";
import { ressortQuery } from "@/lib/news/queries";
import { getRessort } from "@/lib/news/ressorts";

export const Route = createFileRoute("/ressort/$slug")({
  loader: async ({ context, params }) => {
    const ressort = getRessort(params.slug);
    if (!ressort) throw notFound();
    await context.queryClient.ensureQueryData(ressortQuery(ressort.slug));
    return { ressort };
  },
  head: ({ loaderData, params }) => {
    const url = `https://www.punktplus.eu/ressort/${params.slug}`;
    const name = loaderData?.ressort.name ?? "Ressort";
    const description = loaderData
      ? `${loaderData.ressort.name}: ${loaderData.ressort.description} – aktuelle Meldungen österreichischer Medien bei Punktplus.eu.`
      : "Aktuelle Meldungen bei Punktplus.eu.";
    return {
      meta: [
        { title: `${name} – Punktplus.eu` },
        { name: "description", content: description },
        { property: "og:title", content: `${name} – Punktplus.eu` },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        { property: "og:url", content: url },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: RessortPage,
});

function RessortPage() {
  const { ressort } = Route.useLoaderData();
  const { data: articles } = useSuspenseQuery(ressortQuery(ressort.slug));
  const [lead, ...rest] = articles;
  const grid = rest.slice(0, 6);
  const more = rest.slice(6);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-10">
      <header className="rule-thick pt-3">
        <h1 className="headline text-5xl md:text-6xl">
          {ressort.name}
          <span className="text-primary">.</span>
        </h1>
        <p className="mt-2 text-muted-foreground">{ressort.description}</p>
      </header>

      <div className="mt-5 border-y border-border py-3">
        <ShareButtons compact title={`${ressort.name} – Punktplus.eu`} />
      </div>

      <AdSlot placement="top" className="mt-8" />

      {!lead ? (
        <p className="py-20 text-center text-muted-foreground">
          In diesem Ressort gibt es gerade keine aktuellen Meldungen.
        </p>
      ) : (
        <>
          <section className="mt-8 grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <LeadStory article={lead} />
            </div>
            <div className="grid content-start gap-8 sm:grid-cols-2 lg:col-span-5">
              {grid.slice(0, 4).map((a) => (
                <StoryCard key={a.id} article={a} size="sm" />
              ))}
            </div>
          </section>
          {grid.length > 4 && (
            <section className="mt-12 grid gap-8 sm:grid-cols-2">
              {grid.slice(4).map((a) => (
                <StoryCard key={a.id} article={a} />
              ))}
            </section>
          )}
          <AdSlot placement="feed" className="mt-14" />
          {more.length > 0 && (
            <section className="mt-14">
              <div className="rule-thick pt-2">
                <h2 className="headline text-2xl">
                  Weitere Meldungen<span className="text-primary">.</span>
                </h2>
              </div>
              <div className="mt-6 grid gap-6 md:grid-cols-2">
                {more.map((a) => (
                  <StoryRow key={a.id} article={a} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
