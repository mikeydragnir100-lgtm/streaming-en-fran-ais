import { describe, expect, it } from "vitest";
import { languageReportSchema } from "./language-report";

const report = { anime_id: 21, anime_title: "One Piece", platform: "ADN", french_format: "vf", source_url: "https://animationdigitalnetwork.com/video/561-one-piece", details: "" };

describe("Signalement de langue", () => {
  it("accepts a title, platform, French format and evidence link", () => {
    expect(languageReportSchema.safeParse(report).success).toBe(true);
  });
  it("allows reporting a missing title without a catalogue ID", () => {
    expect(languageReportSchema.safeParse({ ...report, anime_id: null }).success).toBe(true);
  });
  it("rejects missing platform evidence", () => {
    expect(languageReportSchema.safeParse({ ...report, source_url: "" }).success).toBe(false);
  });
  it("rejects non-French formats", () => {
    expect(languageReportSchema.safeParse({ ...report, french_format: "vo" }).success).toBe(false);
  });
  it("rejects unsafe evidence URLs", () => {
    expect(languageReportSchema.safeParse({ ...report, source_url: "javascript:alert(1)" }).success).toBe(false);
  });
});