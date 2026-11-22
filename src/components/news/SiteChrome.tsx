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
      Punkt<span className={dotClassName}>.</span>
    </span>
  );
}

export function SiteHeader() {
  return (
    <header className="bg-background">
      <div className="border-b border-border">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2 meta">
          <Today />
          <span className="hidden sm:inline">Nachrichten aus Österreichs Redaktionen</span>
          <Link to="/quellen" className="font-semibold text-foreground hover:text-primary">
            Quellen
          </Link>
        </div>
      </div>
      <div className="bg-primary text-primary-foreground">
        <div className="mx-auto max-w-7xl px-4 pb-4 pt-6 text-center md:pt-8">
          <Link to="/" aria-label="Punkt – Startseite" className="inline-block">
            <Wordmark
              className="headline block text-6xl font-bold tracking-tight md:text-8xl"
              dotClassName="text-primary-foreground"
            />
          </Link>
          <p className="meta mt-1 uppercase tracking-[0.3em] text-primary-foreground/80">
            Das Wichtigste. Auf den Punkt.
          </p>
        </div>
      </div>
      <nav aria-label="Ressorts" className="sticky top-0 z-30 border-b border-primary bg-background/95 backdrop-blur">
        <ul className="no-scrollbar mx-auto flex max-w-7xl gap-1 overflow-x-auto px-2 md:justify-center">
          <li>
            <Link
              to="/"
              activeOptions={{ exact: true }}
              className="block whitespace-nowrap px-3 py-3 text-sm font-semibold transition-colors hover:text-primary data-[status=active]:text-primary data-[status=active]:underline data-[status=active]:underline-offset-4"
            >
              Startseite
            </Link>
          </li>
          {RESSORTS.map((r) => (
            <li key={r.slug}>
              <Link
                to="/ressort/$slug"
                params={{ slug: r.slug }}
                className="block whitespace-nowrap px-3 py-3 text-sm font-semibold transition-colors hover:text-primary data-[status=active]:text-primary data-[status=active]:underline data-[status=active]:underline-offset-4"
              >
                {r.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-masthead text-masthead-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Wordmark className="headline text-5xl font-bold" />
          <p className="mt-3 max-w-sm text-sm opacity-75">
            Punkt sammelt laufend die Schlagzeilen österreichischer Redaktionen. Jede Meldung führt zum
            vollständigen Originalartikel.
          </p>
        </div>
        <div>
          <p className="kicker">Ressorts</p>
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
          <p className="kicker">Quellen</p>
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
