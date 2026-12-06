import { describe, expect, it } from "vitest";
import { animeProposalSchema, languageReportSchema } from "./language-report";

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

describe("Proposer un animé avec français garanti", () => {
  const proposal = { ...report, anime_id: null };
  it.each(["vf", "vostfr", "both"])("accepts French availability %s with platform evidence", (french_format) => {
    expect(animeProposalSchema.safeParse({ ...proposal, french_format }).success).toBe(true);
  });
  it("keeps a visitor proposal pending rather than verified", () => {
    expect(animeProposalSchema.parse(proposal).status).toBe("pending");
    expect(animeProposalSchema.safeParse({ ...proposal, status: "verified" }).success).toBe(false);
  });
  it("rejects a proposal without French audio or French subtitles", () => {
    expect(animeProposalSchema.safeParse({ ...proposal, french_format: "en" }).success).toBe(false);
  });
  it("requires platform evidence before submission", () => {
    expect(animeProposalSchema.safeParse({ ...proposal, platform: "" }).success).toBe(false);
    expect(animeProposalSchema.safeParse({ ...proposal, source_url: "" }).success).toBe(false);
  });
});