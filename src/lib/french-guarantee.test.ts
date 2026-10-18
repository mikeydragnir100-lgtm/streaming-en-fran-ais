import { describe, expect, it } from "vitest";
import {
  DEFAULT_SETTINGS,
  evaluateTitle,
  offerBadges,
  preferenceRank,
  type PlatformOffer,
} from "./french-guarantee";

const vfOnly: PlatformOffer = { platform: "A", url: "", audio: ["fr"], subs: [] };
const jaSubFr: PlatformOffer = { platform: "B", url: "", audio: ["ja"], subs: ["fr"] };
const jaNoFr: PlatformOffer = { platform: "C", url: "", audio: ["ja"], subs: ["en"] };
const enSubFr: PlatformOffer = { platform: "D", url: "", audio: ["en"], subs: ["fr"] };

describe("Français garanti", () => {
  it("shows a title with a VF", () => {
    expect(evaluateTitle([vfOnly], DEFAULT_SETTINGS)?.kind).toBe("confirmed");
  });
  it("shows a title with French subtitles whatever the audio", () => {
    expect(evaluateTitle([jaSubFr], DEFAULT_SETTINGS)?.kind).toBe("confirmed");
  });
  it("hides a title with neither VF nor French subtitles", () => {
    expect(evaluateTitle([jaNoFr], DEFAULT_SETTINGS)).toBeNull();
  });
  it("hides unknown-language titles by default", () => {
    expect(evaluateTitle(undefined, DEFAULT_SETTINGS)).toBeNull();
  });
  it("shows unknown-language titles when the toggle is on", () => {
    expect(evaluateTitle(undefined, { ...DEFAULT_SETTINGS, showUnconfirmed: true })?.kind).toBe(
      "unconfirmed",
    );
  });
  it("builds readable badges", () => {
    expect(offerBadges({ platform: "X", url: "", audio: ["fr", "ja", "ko"], subs: ["fr"] })).toEqual([
      "VF",
      "VO japonaise + sous-titres FR",
      "VO coréenne + sous-titres FR",
    ]);
  });
  it("audio filter keeps the French rule (japanese audio without FR subs is hidden)", () => {
    const s = { ...DEFAULT_SETTINGS, audio: "ja" as const };
    expect(evaluateTitle([jaNoFr, vfOnly], s)).toBeNull();
    expect(evaluateTitle([jaSubFr], s)?.kind).toBe("confirmed");
  });
  it("ranks by preference", () => {
    const en = evaluateTitle([enSubFr], DEFAULT_SETTINGS)!;
    const vf = evaluateTitle([vfOnly], DEFAULT_SETTINGS)!;
    expect(preferenceRank(vf, "vf")).toBeLessThan(preferenceRank(en, "vf"));
    expect(preferenceRank(en, "en-subfr")).toBeLessThan(preferenceRank(vf, "en-subfr"));
  });
});
