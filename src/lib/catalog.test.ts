import { describe, expect, it } from "vitest";
import { CURATED_ANIME, LANGUAGE_DB, fetchAnime, fetchAnimeList, searchCuratedAnime } from "./catalog";
import { DEFAULT_SETTINGS, evaluateTitle } from "./french-guarantee";

describe("Catalogue français sourcé", () => {
  it("provides many more titles without the former 25-result limit", async () => {
    expect(CURATED_ANIME.length).toBeGreaterThanOrEqual(60);
    expect(await fetchAnimeList("")).toHaveLength(CURATED_ANIME.length);
    expect(new Set(CURATED_ANIME.map((a) => a.mal_id)).size).toBe(CURATED_ANIME.length);
  });
  it("only confirms offers backed by platform evidence", () => {
    for (const anime of CURATED_ANIME) {
      const offers = LANGUAGE_DB[anime.mal_id];
      expect(evaluateTitle(offers, DEFAULT_SETTINGS)?.kind).toBe("confirmed");
      expect(offers?.length).toBeGreaterThan(0);
      for (const offer of offers ?? []) {
        expect(offer.sourceUrl).toMatch(/^https:\/\/animationdigitalnetwork.com\/video\/\d+-/);
        expect(offer.verifiedAt).toBe("2026-12-05");
        expect(offer.region).toBe("FR");
      }
    }
  });
  it("keeps VF and VOSTFR separate for each platform", () => {
    expect(LANGUAGE_DB[552]?.[0]?.audio).toEqual(["fr"]);
    expect(LANGUAGE_DB[552]?.[0]?.subs).toEqual([]);
    expect(LANGUAGE_DB[10087]?.[0]?.audio).toEqual(["ja"]);
    expect(LANGUAGE_DB[10087]?.[0]?.subs).toEqual(["fr"]);
    expect(evaluateTitle(LANGUAGE_DB[10087], { ...DEFAULT_SETTINGS, audio: "fr" })).toBeNull();
  });
  it("accepts Chinese audio only with confirmed French subtitles", () => {
    expect(LANGUAGE_DB[61952]?.[0]?.audio).toEqual(["zh"]);
    expect(evaluateTitle(LANGUAGE_DB[61952], { ...DEFAULT_SETTINGS, audio: "zh" })?.kind).toBe("confirmed");
  });
  it("finds French names and original aliases ignoring punctuation and accents", () => {
    expect(searchCuratedAnime("attaque des titans").some((a) => a.mal_id === 16498)).toBe(true);
    expect(searchCuratedAnime("Shingeki no Kyojin").some((a) => a.mal_id === 16498)).toBe(true);
  });
  it("opens a curated anime without the external search API", async () => {
    expect((await fetchAnime(21)).title).toBe("One Piece");
  });
});