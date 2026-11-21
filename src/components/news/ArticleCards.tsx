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

export function LeadStory({ article }: { article: Article }) {
  return (
    <Link to="/artikel/$id" params={{ id: article.id }} className="group block">
      <ArticleImage article={article} eager />
      <div className="mt-4">
        <Kicker article={article} />
        <h2 className="headline mt-2 text-3xl md:text-5xl">
          <span className="story-link">{article.title}</span>
        </h2>
        {article.teaser && <p className="lede mt-3 text-foreground/85">{article.teaser}</p>}
        <Meta article={article} className="mt-3" />
      </div>
    </Link>
  );
}

export function StoryCard({ article, size = "md" }: { article: Article; size?: "sm" | "md" }) {
  return (
    <Link to="/artikel/$id" params={{ id: article.id }} className="group block">
      <ArticleImage article={article} />
      <div className="mt-3">
        <Kicker article={article} />
        <h3 className={cn("headline mt-1", size === "md" ? "text-xl md:text-2xl" : "text-lg")}>
          <span className="story-link">{article.title}</span>
        </h3>
        {article.teaser && (
          <p className={cn("mt-2 text-sm leading-relaxed text-foreground/75", size === "md" ? "line-clamp-3" : "line-clamp-2")}>
            {article.teaser}
          </p>
        )}
        <Meta article={article} className="mt-2" />
      </div>
    </Link>
  );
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
    <div className="rule-thick flex items-baseline justify-between pt-2">
      <h2 className="headline text-2xl">
        {title}
        <span className="text-primary">.</span>
      </h2>
      {to && (
        <Link to="/ressort/$slug" params={{ slug: to }} className="kicker hover:underline">
          Alle Meldungen →
        </Link>
      )}
    </div>
  );
}
