import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { RESSORTS } from "@/lib/news/ressorts";
import { SOURCES } from "@/lib/news/sources";
import { formatFullDate } from "@/lib/news/format";

function Today() {
  const [date, setDate] = useState<string | null>(null);
  useEffect(() => setDate(formatFullDate(new Date())), []);
  return <span suppressHydrationWarning>{date ?? "\u00a0"}</span>;
}

export function Wordmark({ className, dotClassName = "text-primary" }: { className?: string; dotClassName?: string }) {
  return (
    <span className={className}>
      Punkt<span className="font-normal">plus</span>
      <span className={dotClassName}>.at</span>
    </span>
  );
}

export function SiteHeader() {
  const link =
    "block whitespace-nowrap px-3 py-4 text-[1.05rem] font-display transition-colors hover:bg-primary-foreground/15 data-[status=active]:bg-primary-foreground/20";
  return (
    <header className="sticky top-0 z-30 bg-primary text-primary-foreground shadow-md">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4">
        <Link to="/" aria-label="Punktplus.at – Startseite" className="shrink-0 py-2">
          <Wordmark className="headline block text-3xl italic tracking-tight" dotClassName="text-primary-foreground" />
        </Link>
        <nav aria-label="Ressorts" className="min-w-0 flex-1">
          <ul className="no-scrollbar flex overflow-x-auto">
            {RESSORTS.map((r) => (
              <li key={r.slug}>
                <Link to="/ressort/$slug" params={{ slug: r.slug }} className={link}>
                  {r.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="hidden shrink-0 text-right text-xs leading-tight lg:block">
          <Today />
          <br />
          <Link to="/quellen" className="font-semibold hover:underline">Quellen</Link>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-masthead text-masthead-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Wordmark className="headline text-5xl font-bold" dotClassName="text-masthead-foreground" />
          <p className="mt-3 max-w-sm text-sm opacity-75">
            Punktplus.at sammelt laufend die Schlagzeilen österreichischer Redaktionen. Jede Meldung führt zum
            vollständigen Originalartikel.
          </p>
        </div>
        <div>
          <p className="kicker text-primary-foreground!">Ressorts</p>
          <ul className="mt-3 grid grid-cols-2 gap-y-1.5 text-sm">
            {RESSORTS.map((r) => (
              <li key={r.slug}>
                <Link to="/ressort/$slug" params={{ slug: r.slug }} className="opacity-80 hover:opacity-100">
                  {r.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="kicker text-primary-foreground!">Quellen</p>
          <ul className="mt-3 space-y-1.5 text-sm">
            {SOURCES.map((s) => (
              <li key={s.id}>
                <a href={s.homepage} target="_blank" rel="noreferrer" className="opacity-80 hover:opacity-100">
                  {s.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-masthead-foreground/15">
        <p className="mx-auto max-w-7xl px-4 py-4 text-xs opacity-60">
          Texte und Fotos © der jeweiligen Medien. Symbolbilder kennzeichnen Meldungen ohne eigenes Foto.
        </p>
      </div>
    </footer>
  );
}
