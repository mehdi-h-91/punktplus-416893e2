import { createFileRoute } from "@tanstack/react-router";
import { SOURCES } from "@/lib/news/sources";

export const Route = createFileRoute("/quellen")({
  head: () => ({
    meta: [
      { title: "Quellen – Punktplus.eu" },
      { name: "description", content: "Aus diesen österreichischen Medien und Agenturen bezieht Punktplus.eu seine Meldungen." },
      { property: "og:title", content: "Quellen – Punktplus.eu" },
      { property: "og:description", content: "Die österreichischen Redaktionen hinter den Meldungen bei Punktplus.eu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: "https://www.punktplus.eu/quellen" },
    ],
    links: [{ rel: "canonical", href: "https://www.punktplus.eu/quellen" }],
  }),
  component: SourcesPage,
});

function SourcesPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 pt-10">
      <header className="rule-thick pt-3">
        <h1 className="headline text-5xl">
          Quellen<span className="text-primary">.</span>
        </h1>
        <p className="lede mt-4 text-foreground/80">
          Punktplus.eu liest laufend die öffentlichen Nachrichten-Feeds österreichischer Medien und der Austria Presse
          Agentur. Zu jeder Meldung zeigen wir Titel, Kurztext und Foto – der ganze Artikel bleibt bei der Redaktion.
        </p>
      </header>
      <ul className="mt-10 divide-y divide-border border-y border-border">
        {SOURCES.map((s) => (
          <li key={s.id} className="flex flex-wrap items-baseline justify-between gap-2 py-5">
            <div>
              <h2 className="headline text-2xl">{s.name}</h2>
              <p className="text-sm text-muted-foreground">{s.description}</p>
            </div>
            <a href={s.homepage} target="_blank" rel="noreferrer" className="kicker hover:underline">
              {s.homepage.replace("https://", "")} →
            </a>
          </li>
        ))}
      </ul>
      <section className="mt-12 grid gap-6 md:grid-cols-3">
        <div>
          <p className="kicker">Fotos</p>
          <p className="mt-2 text-sm text-foreground/80">Wo vorhanden, das Foto der Redaktion.</p>
        </div>
        <div>
          <p className="kicker">Bildsuche</p>
          <p className="mt-2 text-sm text-foreground/80">
            Fehlt eines, suchen wir in Wikimedia Commons nach den Namen und Orten aus der Meldung.
          </p>
        </div>
        <div>
          <p className="kicker">Symbolbild</p>
          <p className="mt-2 text-sm text-foreground/80">Findet sich nichts Passendes, zeigen wir ein gekennzeichnetes Symbolbild zum Thema.</p>
        </div>
      </section>
    </div>
  );
}
