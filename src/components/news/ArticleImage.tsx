import { useState } from "react";
import type { Article } from "@/lib/news/types";
import { cn } from "@/lib/utils";

interface Props {
  article: Article;
  className?: string;
  eager?: boolean;
  showCredit?: boolean;
}

/** Source photo first; if missing or broken, the topic photo that matches the article. */
export function ArticleImage({ article, className, eager, showCredit }: Props) {
  const [failed, setFailed] = useState(false);
  const usingFallback = failed || !article.image;
  const src = usingFallback ? article.fallbackImage : (article.image ?? article.fallbackImage);
  const credit = usingFallback
    ? "Symbolbild"
    : article.imageKind === "search"
      ? (article.imageCredit ?? "Foto: Wikimedia Commons")
      : `Foto: ${article.sourceName}`;

  return (
    <figure className={cn("relative", className)}>
      <div className="photo aspect-[16/10] w-full">
        <img
          src={src}
          alt={article.title}
          loading={eager ? "eager" : "lazy"}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      </div>
      {usingFallback && !showCredit && (
        <span className="absolute left-2 top-2 bg-background/90 px-1.5 py-0.5 text-[0.6rem] font-semibold uppercase tracking-widest text-muted-foreground">
          Symbolbild
        </span>
      )}
      {showCredit && <figcaption className="meta mt-2">{credit}</figcaption>}
    </figure>
  );
}
