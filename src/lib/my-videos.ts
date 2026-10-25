import { useCallback, useEffect, useState } from "react";
import type { Episode } from "./catalog";

const KEY = "fr-garanti-my-videos";

type Store = Record<number, Episode[]>;

function readStore(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Store) : {};
  } catch {
    return {};
  }
}

/** Extrait l'identifiant YouTube depuis une URL ou un ID brut. */
export function parseYouTubeId(input: string): string | null {
  const s = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
  const m =
    s.match(/[?&]v=([a-zA-Z0-9_-]{11})/) ||
    s.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/) ||
    s.match(/(?:embed|shorts|live)\/([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : null;
}

/** Vidéos personnelles de l'utilisateur, par anime (mal_id), en localStorage. */
export function useMyVideos(animeId: number) {
  const [videos, setVideos] = useState<Episode[]>([]);

  useEffect(() => {
    setVideos(readStore()[animeId] ?? []);
  }, [animeId]);

  const persist = useCallback(
    (next: Episode[]) => {
      const store = readStore();
      if (next.length) store[animeId] = next;
      else delete store[animeId];
      localStorage.setItem(KEY, JSON.stringify(store));
      setVideos(next);
    },
    [animeId],
  );

  const add = useCallback(
    (title: string, urlOrId: string, lang: string): string | null => {
      const youtubeId = parseYouTubeId(urlOrId);
      if (!youtubeId) return "Lien YouTube invalide.";
      const t = title.trim() || "Ma vidéo";
      setVideos((cur) => {
        if (cur.some((v) => v.youtubeId === youtubeId)) return cur;
        const next = [...cur, { title: t, youtubeId, lang }];
        persist(next);
        return next;
      });
      return null;
    },
    [persist],
  );

  const remove = useCallback(
    (youtubeId: string) => {
      setVideos((cur) => {
        const next = cur.filter((v) => v.youtubeId !== youtubeId);
        persist(next);
        return next;
      });
    },
    [persist],
  );

  return { videos, add, remove };
}
