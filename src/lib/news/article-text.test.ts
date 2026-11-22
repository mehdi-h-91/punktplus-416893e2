import { describe, expect, it } from "vitest";
import { articleParagraphs } from "./feeds.server";

const para = (n: number, word = "Wort") => Array.from({ length: n }, () => word).join(" ");

describe("article text on the article page", () => {
  it("never shows more than 1400 characters", () => {
    const html = Array.from({ length: 10 }, (_, i) => `<p>${para(60, `Satz${i}`)}</p>`).join("");
    const text = articleParagraphs(html);
    expect(text.join("").length).toBeLessThanOrEqual(1400);
    expect(text.length).toBeGreaterThan(1);
  });

  it("keeps whole paragraphs when they fit and skips cookie or newsletter notes", () => {
    const html = `<p>Bitte Cookies akzeptieren, damit diese Seite richtig funktioniert und alles lädt.</p><p>${para(20)}</p>`;
    expect(articleParagraphs(html)).toEqual([para(20)]);
  });
});
