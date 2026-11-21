import { describe, expect, it } from "vitest";
import { classifyArticle, imageSearchQueries } from "./classify";

describe("section sorting", () => {
  it("puts a ski race into Sport with the winter sport photo", () => {
    const c = classifyArticle("Shiffrin gewinnt Slalom in Gurgl", "Die US-Amerikanerin siegte im Weltcup.");
    expect(c.ressort).toBe("sport");
    expect(c.fallbackImage).toBe("/images/themen/wintersport.jpg");
  });

  it("puts a football match into Sport with the football photo", () => {
    const c = classifyArticle("Rapid gewinnt 3:0 beim GAK", "Der SK Rapid dreht in der Fußball-Bundesliga auf.");
    expect(c.ressort).toBe("sport");
    expect(c.fallbackImage).toBe("/images/themen/fussball.jpg");
  });

  it("uses the outlet's own section label when there is one", () => {
    expect(classifyArticle("Neue Zahlen", "", "Wirtschaft").ressort).toBe("wirtschaft");
    expect(classifyArticle("Eisenkot lädt Likud zu Gesprächen", "", "Ausland").ressort).toBe("welt");
  });

  it("sends Austrian party politics to Politik", () => {
    const c = classifyArticle("FPÖ kritisiert Regierung im Nationalrat", "Die ÖVP weist die Vorwürfe zurück.");
    expect(c.ressort).toBe("politik");
    expect(c.fallbackImage).toBe("/images/themen/politik.jpg");
  });

  it("sends a police story to Chronik with the police photo", () => {
    const c = classifyArticle("Polizei nimmt Einbrecher in Graz fest", "Der Täter wurde festgenommen.");
    expect(c.ressort).toBe("chronik");
    expect(c.fallbackImage).toBe("/images/themen/chronik.jpg");
  });

  it("has a Leben section for lifestyle stories", () => {
    expect(classifyArticle("Die besten Rezepte für die Adventzeit", "Kochen mit der Familie.").ressort).toBe("leben");
  });
});

describe("photo search words", () => {
  it("searches by the names in the article, not by filler words", () => {
    const queries = imageSearchQueries("Eisenkot lädt Likud-Partei zu Koalitionsgesprächen");
    expect(queries[0]).toContain("Eisenkot");
    expect(queries.join(" ")).not.toMatch(/\b(zu|lädt)\b/);
  });

  it("ignores party acronyms that would find unrelated photos", () => {
    const queries = imageSearchQueries("NEOS: Gratulation an Niko Swatek zur Bestätigung");
    expect(queries.join(" ")).not.toContain("NEOS");
    expect(queries.join(" ")).toContain("Swatek");
  });
});
