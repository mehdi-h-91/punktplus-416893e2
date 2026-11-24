import { Link } from "@tanstack/react-router";
import { getRessort } from "@/lib/news/ressorts";
import { formatStamp } from "@/lib/news/format";
import type { Article } from "@/lib/news/types";
import { cn } from "@/lib/utils";
import { ArticleImage } from "./ArticleImage";

function Meta({ article, className }: { article: Article; className?: string }) {
  return (
    <p className={cn("meta flex flex-wrap items-center gap-x-2", className)}>
      <span className="font-semibold text-foreground">{article.sourceName}</span>
      <span aria-hidden>·</span>
      <time dateTime={article.publishedAt}>{formatStamp(article.publishedAt)}</time>
    </p>
  );
}

function Kicker({ article }: { article: Article }) {
  return <span className="kicker">{getRessort(article.ressort)?.name}</span>;
}

function OverlayCard({ article, big, eager }: { article: Article; big?: boolean; eager?: boolean }) {
  return (
    <Link to="/artikel/$id" params={{ id: article.id }} className="group relative block h-full overflow-hidden">
      <ArticleImage article={article} {...(eager ? { eager } : {})} className="h-full [&_.photo]:h-full" />
      <div className="overlay-shade pointer-events-none absolute inset-0" />
      <span className="badge-red absolute right-3 top-3">{getRessort(article.ressort)?.name}</span>
      <div className="absolute inset-x-0 bottom-0 p-4 text-primary-foreground">
        <h2 className={cn("headline", big ? "text-2xl md:text-4xl" : "line-clamp-3 text-lg")}>{article.title}</h2>
        {big && article.teaser && <p className="mt-2 line-clamp-2 text-sm opacity-90">{article.teaser}</p>}
        <p className="mt-1 text-xs opacity-75">{article.sourceName} · {formatStamp(article.publishedAt)}</p>
      </div>
    </Link>
  );
}

export function LeadStory({ article }: { article: Article }) {
  return <OverlayCard article={article} big eager />;
}

export function StoryCard({ article }: { article: Article; size?: "sm" | "md" }) {
  return <OverlayCard article={article} />;
}

export function StoryRow({ article }: { article: Article }) {
  return (
    <Link to="/artikel/$id" params={{ id: article.id }} className="group grid grid-cols-[7rem_1fr] gap-4 sm:grid-cols-[10rem_1fr]">
      <ArticleImage article={article} />
      <div>
        <Kicker article={article} />
        <h3 className="headline mt-1 text-lg">
          <span className="story-link">{article.title}</span>
        </h3>
        {article.teaser && <p className="mt-1 line-clamp-2 text-sm text-foreground/75">{article.teaser}</p>}
        <Meta article={article} className="mt-1" />
      </div>
    </Link>
  );
}

export function LatestList({ articles }: { articles: Article[] }) {
  return (
    <ol className="divide-y divide-border">
      {articles.map((a) => (
        <li key={a.id}>
          <Link to="/artikel/$id" params={{ id: a.id }} className="group flex gap-3 py-3">
            <time dateTime={a.publishedAt} className="meta w-12 shrink-0 pt-0.5 font-semibold text-primary">
              {formatStamp(a.publishedAt).replace(" Uhr", "")}
            </time>
            <div>
              <p className="headline text-base leading-snug">
                <span className="story-link">{a.title}</span>
              </p>
              <p className="meta mt-1">{a.sourceName}</p>
            </div>
          </Link>
        </li>
      ))}
    </ol>
  );
}

export function SectionHeading({ title, to }: { title: string; to?: string }) {
  return (
    <div className="flex items-center justify-between border-b-2 border-primary">
      <h2 className="headline bg-primary px-4 py-1.5 text-lg uppercase text-primary-foreground">{title}</h2>
      {to && (
        <Link to="/ressort/$slug" params={{ slug: to }} className="kicker hover:underline">
          Alle Meldungen →
        </Link>
      )}
    </div>
  );
}
