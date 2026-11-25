// One place for every social network on the site: the profiles Punktplus.eu
// links to, and the networks a reader can share an article to.
// Change a profile link here and it updates in the header, the footer and
// every share bar at once.

export type SocialAccountId =
  | "facebook"
  | "instagram"
  | "tiktok"
  | "x"
  | "youtube"
  | "telegram"
  | "linkedin";

export type SocialAccount = {
  id: SocialAccountId;
  name: string;
  href: string;
};

/**
 * Punktplus.eu does not have its own profiles yet, so these point at the
 * matching handle names. Replace the hrefs as soon as the real pages exist.
 */
export const SOCIAL_ACCOUNTS: SocialAccount[] = [
  { id: "facebook", name: "Facebook", href: "https://www.facebook.com/punktplus.eu" },
  { id: "instagram", name: "Instagram", href: "https://www.instagram.com/punktplus.eu" },
  { id: "tiktok", name: "TikTok", href: "https://www.tiktok.com/@punktplus.eu" },
  { id: "x", name: "X", href: "https://x.com/punktplus_eu" },
  { id: "youtube", name: "YouTube", href: "https://www.youtube.com/@punktplus.eu" },
  { id: "telegram", name: "Telegram", href: "https://t.me/punktplus_eu" },
  { id: "linkedin", name: "LinkedIn", href: "https://www.linkedin.com/company/punktplus-eu" },
];

/** Networks a reader can publish the current page to. */
export type ShareNetwork = {
  id: string;
  name: string;
  /** Built from the encoded page URL and the encoded headline. */
  url: (u: string, t: string) => string;
};

export const SHARE_NETWORKS: ShareNetwork[] = [
  { id: "facebook", name: "Facebook", url: (u) => `https://www.facebook.com/sharer/sharer.php?u=${u}` },
  { id: "x", name: "X", url: (u, t) => `https://twitter.com/intent/tweet?url=${u}&text=${t}` },
  { id: "whatsapp", name: "WhatsApp", url: (u, t) => `https://wa.me/?text=${t}%20${u}` },
  { id: "telegram", name: "Telegram", url: (u, t) => `https://t.me/share/url?url=${u}&text=${t}` },
  { id: "linkedin", name: "LinkedIn", url: (u) => `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
  {
    id: "pinterest",
    name: "Pinterest",
    url: (u, t) => `https://pinterest.com/pin/create/button/?url=${u}&description=${t}`,
  },
  { id: "reddit", name: "Reddit", url: (u, t) => `https://www.reddit.com/submit?url=${u}&title=${t}` },
  { id: "threads", name: "Threads", url: (u, t) => `https://threads.net/intent/post?text=${t}%20${u}` },
  { id: "mail", name: "E-Mail", url: (u, t) => `mailto:?subject=${t}&body=${u}` },
];

/** Viber opens in the app itself, so it is offered separately from the web networks. */
export function viberShareUrl(u: string, t: string): string {
  return `viber://forward?text=${t}%20${u}`;
}
