import type { PlatformOffer } from "./french-guarantee";

import { VERIFIED_TITLES } from "./verified-catalog";

// Seules les offres sourcées, plateforme par plateforme, confirment une langue.
export const LANGUAGE_DB: Record<number, PlatformOffer[]> = Object.fromEntries(
  VERIFIED_TITLES.map(({ anime, offers }) => [anime.mal_id, offers]),
);

export interface Anime {
  mal_id: number;
  title: string;
  aliases?: string[];
  title_english?: string | null;
  images: { webp?: { large_image_url?: string; image_url?: string } };
  synopsis?: string | null;
  year?: number | null;
  score?: number | null;
  episodes?: number | null;
  genres?: { name: string }[];
  streaming?: { name: string; url: string }[];
  trailer?: { youtube_id?: string | null } | null;
}

const API = "https://api.jikan.moe/v4";

export const CURATED_ANIME: Anime[] = VERIFIED_TITLES.map(({ anime }) => anime);

function normalize(text: string): string {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function searchCuratedAnime(q: string): Anime[] {
  const term = normalize(q.trim());
  return CURATED_ANIME.filter((anime) =>
    [anime.title, anime.title_english ?? "", ...(anime.aliases ?? [])].some((title) => normalize(title).includes(term)),
  );
}

export async function fetchAnimeList(q: string): Promise<Anime[]> {
  const local = searchCuratedAnime(q);
  if (!q.trim() || local.length > 0) return local;
  const res = await fetch(`${API}/anime?q=${encodeURIComponent(q.trim())}&limit=25&sfw=true&order_by=members&sort=desc`, { signal: AbortSignal.timeout(6000) });
  if (!res.ok) throw new Error("Recherche étendue indisponible. Le catalogue français reste accessible.");
  const json = (await res.json()) as { data: Anime[] };
  const seen = new Set<number>();
  return json.data.filter((a) => (seen.has(a.mal_id) ? false : (seen.add(a.mal_id), true)));
}

export async function fetchAnime(id: number): Promise<Anime> {
  const local = CURATED_ANIME.find((anime) => anime.mal_id === id);
  if (local) return local;
  const res = await fetch(`${API}/anime/${id}/full`);
  if (!res.ok) throw new Error("Anime introuvable.");
  return ((await res.json()) as { data: Anime }).data;
}

// Les bandes-annonces restent un complément facultatif : leur indisponibilité
// ne bloque jamais une fiche du catalogue sourcé.
export async function fetchAnimeTrailer(id: number): Promise<string | null> {
  try {
    const res = await fetch(`${API}/anime/${id}/full`, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) return null;
    const json = (await res.json()) as { data: Anime };
    return json.data.trailer?.youtube_id ?? null;
  } catch {
    return null;
  }
}

// Épisodes YouTube officiels (chaînes légales) lus directement dans l'app.
export interface Episode { title: string; youtubeId: string; lang: string }
export const YOUTUBE_EPISODES: Record<number, Episode[]> = {};
