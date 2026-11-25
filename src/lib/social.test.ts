import { describe, expect, it } from "vitest";
import { BRAND_PATHS } from "@/components/news/SocialIcons";
import { SHARE_NETWORKS, SOCIAL_ACCOUNTS, viberShareUrl } from "./social";

describe("social networks", () => {
  it("links every profile to a real https page", () => {
    expect(SOCIAL_ACCOUNTS.length).toBeGreaterThanOrEqual(7);
    for (const a of SOCIAL_ACCOUNTS) {
      expect(a.href.startsWith("https://"), a.id).toBe(true);
      expect(a.name.length, a.id).toBeGreaterThan(0);
    }
  });

  it("has a drawn icon for every profile and every share network", () => {
    for (const a of SOCIAL_ACCOUNTS) {
      expect(BRAND_PATHS[a.id], a.id).toBeTruthy();
    }
    for (const n of SHARE_NETWORKS) {
      if (n.id === "mail") continue; // E-Mail uses the lucide envelope icon
      expect(BRAND_PATHS[n.id], n.id).toBeTruthy();
    }
  });

  it("builds share links that carry the page url and headline", () => {
    const u = encodeURIComponent("https://punktplus.eu/");
    const t = encodeURIComponent("Test%20Meldung");
    const fb = SHARE_NETWORKS.find((n) => n.id === "facebook")!;
    expect(fb.url(u, t)).toBe(`https://www.facebook.com/sharer/sharer.php?u=${u}`);
    const wa = SHARE_NETWORKS.find((n) => n.id === "whatsapp")!;
    expect(wa.url(u, t)).toBe(`https://wa.me/?text=${t}%20${u}`);
    const mail = SHARE_NETWORKS.find((n) => n.id === "mail")!;
    expect(mail.url(u, t)).toBe(`mailto:?subject=${t}&body=${u}`);
    expect(viberShareUrl(u, t)).toBe(`viber://forward?text=${t}%20${u}`);
  });

  it("offers the networks readers asked for", () => {
    const ids = SHARE_NETWORKS.map((n) => n.id);
    for (const id of ["facebook", "x", "whatsapp", "telegram", "linkedin", "pinterest", "reddit", "threads", "mail"]) {
      expect(ids, id).toContain(id);
    }
  });
});
