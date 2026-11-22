import { describe, expect, it } from "vitest";
import { adsTxtLine, isValidAdsenseClient } from "./ads";

describe("AdSense config", () => {
  it("accepts only ca-pub- IDs with 16 digits", () => {
    expect(isValidAdsenseClient("ca-pub-1234567890123456")).toBe(true);
    expect(isValidAdsenseClient("pub-1234567890123456")).toBe(false);
    expect(isValidAdsenseClient("ca-pub-12345")).toBe(false);
    expect(isValidAdsenseClient("")).toBe(false);
  });

  it("builds the Google ads.txt line from the publisher ID", () => {
    expect(adsTxtLine("ca-pub-1234567890123456")).toBe(
      "google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0",
    );
  });
});
