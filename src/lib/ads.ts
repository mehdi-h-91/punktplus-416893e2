// Google AdSense settings. The publisher ID is public (it appears in every page's HTML),
// so it lives in code. Leave it empty to turn ads off.
export const ADSENSE_CLIENT = "ca-pub-7333126648187857";

// Optional manual ad units (numeric "data-ad-slot" IDs from AdSense → Ads → By ad unit).
// Without them AdSense Auto ads still places ads once ADSENSE_CLIENT is set.
export const AD_SLOTS = {
  top: "",
  feed: "",
  sidebar: "",
  article: "",
} as const;

export type AdPlacement = keyof typeof AD_SLOTS;

const CLIENT_PATTERN = /^ca-pub-\d{16}$/;

export function isValidAdsenseClient(client: string): boolean {
  return CLIENT_PATTERN.test(client.trim());
}

export function adsenseScriptUrl(client: string): string {
  return `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`;
}

/** The single ads.txt line Google requires for an AdSense publisher. */
export function adsTxtLine(client: string): string {
  const pub = client.trim().replace(/^ca-/, "");
  return `google.com, ${pub}, DIRECT, f08c47fec0942fa0`;
}

export const adsEnabled = isValidAdsenseClient(ADSENSE_CLIENT);
