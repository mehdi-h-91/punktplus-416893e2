import { useEffect, useState } from "react";
import { Mail, Phone } from "lucide-react";
import { SHARE_NETWORKS, viberShareUrl } from "@/lib/social";
import { SocialIcon } from "./SocialIcons";

/**
 * Share bar. The full variant sits under an article and names every network;
 * the compact variant is a slim icon row used on the home page and in the
 * sections, so any page can be published, not only single articles.
 */
export function ShareButtons({ title, compact = false }: { title: string; compact?: boolean }) {
  const [href, setHref] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => setHref(window.location.href), []);

  const u = encodeURIComponent(href);
  const t = encodeURIComponent(title);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const networks = [...SHARE_NETWORKS];
  const viber = { id: "viber", name: "Viber", url: (uu: string, tt: string) => viberShareUrl(uu, tt) };
  networks.splice(4, 0, viber);

  if (compact) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <span className="kicker mr-1">Teilen</span>
        {href &&
          networks.map((n) => (
            <a
              key={n.name}
              href={n.url(u, t)}
              target="_blank"
              rel="noreferrer noopener"
              aria-label={`${title} auf ${n.name} teilen`}
              title={n.name}
              className="flex h-8 w-8 items-center justify-center border border-border text-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
            >
              {n.id === "mail" ? <Mail className="h-4 w-4" /> : n.id === "viber" ? <Phone className="h-4 w-4" /> : <SocialIcon id={n.id} className="h-4 w-4" />}
            </a>
          ))}
        <button
          type="button"
          onClick={copy}
          className="h-8 border border-border px-3 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
        >
          {copied ? "Kopiert!" : "Link kopieren"}
        </button>
      </div>
    );
  }

  return (
    <div className="mt-8 border-y border-border py-4">
      <p className="kicker mb-3">Teilen</p>
      <div className="flex flex-wrap gap-2">
        {href &&
          networks.map((n) => (
            <a
              key={n.name}
              href={n.url(u, t)}
              target="_blank"
              rel="noreferrer noopener"
              className="flex items-center gap-2 bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground hover:opacity-85"
            >
              {n.id === "mail" ? <Mail className="h-4 w-4" /> : n.id === "viber" ? <Phone className="h-4 w-4" /> : <SocialIcon id={n.id} className="h-4 w-4" />}
              {n.name}
            </a>
          ))}
        <button
          type="button"
          onClick={copy}
          className="border border-primary px-3 py-2 text-sm font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
        >
          {copied ? "Kopiert!" : "Link kopieren (Instagram/TikTok)"}
        </button>
      </div>
    </div>
  );
}
