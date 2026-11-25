import { useEffect, useState } from "react";

const NETWORKS = [
  { name: "Facebook", url: (u: string, t: string) => `https://www.facebook.com/sharer/sharer.php?u=${u}` },
  { name: "X", url: (u: string, t: string) => `https://twitter.com/intent/tweet?url=${u}&text=${t}` },
  { name: "WhatsApp", url: (u: string, t: string) => `https://wa.me/?text=${t}%20${u}` },
  { name: "LinkedIn", url: (u: string) => `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
  { name: "Telegram", url: (u: string, t: string) => `https://t.me/share/url?url=${u}&text=${t}` },
  { name: "Viber", url: (u: string, t: string) => `viber://forward?text=${t}%20${u}` },
  { name: "Pinterest", url: (u: string, t: string) => `https://pinterest.com/pin/create/button/?url=${u}&description=${t}` },
  { name: "Reddit", url: (u: string, t: string) => `https://www.reddit.com/submit?url=${u}&title=${t}` },
  { name: "E-Mail", url: (u: string, t: string) => `mailto:?subject=${t}&body=${u}` },
];

export function ShareButtons({ title }: { title: string }) {
  const [href, setHref] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => setHref(window.location.href), []);
  const u = encodeURIComponent(href);
  const t = encodeURIComponent(title);
  return (
    <div className="mt-8 border-y border-border py-4">
      <p className="kicker mb-3">Teilen</p>
      <div className="flex flex-wrap gap-2">
        {NETWORKS.map((n) => (
          <a key={n.name} href={href ? n.url(u, t) : "#"} target="_blank" rel="noreferrer"
            className="bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground hover:opacity-85">
            {n.name}
          </a>
        ))}
        <button type="button"
          onClick={async () => { await navigator.clipboard.writeText(href); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
          className="border border-primary px-3 py-2 text-sm font-semibold text-primary hover:bg-primary hover:text-primary-foreground">
          {copied ? "Kopiert!" : "Link kopieren (Instagram/TikTok)"}
        </button>
      </div>
    </div>
  );
}
