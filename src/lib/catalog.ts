import type { PlatformOffer } from "./french-guarantee";

// Langues par plateforme, indexées par identifiant MyAnimeList.
// Données d'exemple à vérifier : seule cette liste "confirme" une langue.
// Un titre absent d'ici est considéré "Langue non confirmée".
const CR = "Crunchyroll";
const NF = "Netflix";
const ADN = "ADN";
const cr = (q: string) => `https://www.crunchyroll.com/fr/search?q=${encodeURIComponent(q)}`;
const nf = (q: string) => `https://www.netflix.com/search?q=${encodeURIComponent(q)}`;
const adn = (q: string) => `https://animationdigitalnetwork.com/video?q=${encodeURIComponent(q)}`;

export const LANGUAGE_DB: Record<number, PlatformOffer[]> = {
  5114: [
    { platform: CR, url: cr("Fullmetal Alchemist Brotherhood"), audio: ["ja", "fr"], subs: ["fr"] },
    { platform: NF, url: nf("Fullmetal Alchemist Brotherhood"), audio: ["ja", "en"], subs: ["fr"] },
  ],
  52991: [{ platform: CR, url: cr("Frieren"), audio: ["ja", "fr"], subs: ["fr"] }],
  16498: [
    { platform: CR, url: cr("L'Attaque des Titans"), audio: ["ja", "fr"], subs: ["fr"] },
    { platform: ADN, url: adn("L'Attaque des Titans"), audio: ["ja"], subs: ["fr"] },
  ],
  38000: [
    { platform: CR, url: cr("Demon Slayer"), audio: ["ja", "fr"], subs: ["fr"] },
    { platform: NF, url: nf("Demon Slayer"), audio: ["ja", "fr"], subs: ["fr"] },
  ],
  40748: [{ platform: CR, url: cr("Jujutsu Kaisen"), audio: ["ja", "fr"], subs: ["fr"] }],
  21: [
    { platform: CR, url: cr("One Piece"), audio: ["ja"], subs: ["fr"] },
    { platform: NF, url: nf("One Piece"), audio: ["ja", "fr"], subs: ["fr"] },
  ],
  1535: [{ platform: NF, url: nf("Death Note"), audio: ["ja", "fr", "en"], subs: ["fr"] }],
  20: [{ platform: ADN, url: adn("Naruto"), audio: ["ja", "fr"], subs: ["fr"] }],
  30276: [{ platform: NF, url: nf("One Punch Man"), audio: ["ja", "fr"], subs: ["fr"] }],
  11061: [{ platform: NF, url: nf("Hunter x Hunter"), audio: ["ja", "fr"], subs: ["fr"] }],
  9253: [{ platform: CR, url: cr("Steins;Gate"), audio: ["ja"], subs: ["fr"] }],
  // Exemple de titre confirmé SANS français -> toujours masqué
  28977: [{ platform: CR, url: cr("Gintama"), audio: ["ja"], subs: ["en"] }],
};

export interface Anime {
  mal_id: number;
  title: string;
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

export async function fetchAnimeList(q: string): Promise<Anime[]> {
  const url = q.trim()
    ? `${API}/anime?q=${encodeURIComponent(q.trim())}&limit=25&sfw=true&order_by=members&sort=desc`
    : `${API}/top/anime?limit=25&filter=bypopularity`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Catalogue indisponible, réessayez dans un instant.");
  const json = (await res.json()) as { data: Anime[] };
  const seen = new Set<number>();
  return json.data.filter((a) => (seen.has(a.mal_id) ? false : (seen.add(a.mal_id), true)));
}

export async function fetchAnime(id: number): Promise<Anime> {
  const res = await fetch(`${API}/anime/${id}/full`);
  if (!res.ok) throw new Error("Anime introuvable.");
  return ((await res.json()) as { data: Anime }).data;
}

// Épisodes YouTube officiels (chaînes légales) lus directement dans l'app.
export interface Episode { title: string; youtubeId: string; lang: string }
export const YOUTUBE_EPISODES: Record<number, Episode[]> = {};
