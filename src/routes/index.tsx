import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { CURATED_ANIME, fetchAnimeList, LANGUAGE_DB } from "@/lib/catalog";
import { LanguageReportButton } from "@/components/LanguageReportButton";
import { GalleryVideos } from "@/components/GalleryVideos";
import {
  evaluateTitle,
  LANG_LABEL,
  offerBadges,
  preferenceRank,
  type AudioFilter,
  type Lang,
  type Preference,
} from "@/lib/french-guarantee";
import { useSettings } from "@/lib/settings";
import { LangBadge } from "@/components/LangBadge";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Animé VF — animes en français garanti" },
      { name: "description", content: "Cherchez un anime et voyez où le regarder en VF ou avec sous-titres français." },
      { property: "og:title", content: "Animé VF — animes en français garanti" },
      { property: "og:description", content: "Seuls les animes avec VF ou sous-titres français confirmés sont affichés." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const PREFS: { v: Preference; l: string }[] = [
  { v: "vf", l: "VF d'abord" },
  { v: "vostfr", l: "VOSTFR d'abord" },
  { v: "en-subfr", l: "Anglais + ST FR" },
];
const AUDIOS: AudioFilter[] = ["all", "fr", "ja", "en", "ko", "zh"];

function Index() {
  const [settings, update] = useSettings();
  const [input, setInput] = useState("");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setQ(input), 450);
    return () => clearTimeout(t);
  }, [input]);

  const { data, isLoading, error } = useQuery({
    queryKey: ["anime", q],
    queryFn: () => fetchAnimeList(q),
    staleTime: 5 * 60_000,
  });

  const { visible, hidden } = useMemo(() => {
    const list = data ?? [];
    const rows = list
      .map((a) => ({ a, status: evaluateTitle(LANGUAGE_DB[a.mal_id], settings) }))
      .filter((r): r is { a: (typeof list)[number]; status: NonNullable<typeof r.status> } => !!r.status)
      .sort((x, y) => preferenceRank(x.status, settings.preference) - preferenceRank(y.status, settings.preference));
    return { visible: rows, hidden: list.length - rows.length };
  }, [data, settings]);

  return (
    <main className="mx-auto max-w-2xl px-4 pb-16 pt-6">
      <header className="mb-5">
        <h1 className="text-2xl font-extrabold">
          Animé <span className="text-primary">VF</span>
        </h1>
        <p className="text-sm text-muted-foreground">Français garanti : VF ou sous-titres FR, sinon masqué.</p>
      </header>

      <div className="flex gap-2">
        <label className="flex flex-1 items-center gap-2 rounded-xl border border-input bg-card px-3">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Rechercher un anime…"
            className="h-11 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </label>
        <button
          onClick={() => setOpen((o) => !o)}
          aria-label="Réglages de langue"
          className="grid h-11 w-11 place-items-center rounded-xl border border-input bg-card"
          data-active={open}
        >
          <SlidersHorizontal className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        {AUDIOS.map((a) => (
          <button key={a} className="chip" data-active={settings.audio === a} onClick={() => update({ audio: a })}>
            {a === "all" ? "Toutes langues audio" : `Audio ${LANG_LABEL[a as Lang]}`}
          </button>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">{CURATED_ANIME.length} titres · langues sourcées · France</p>
        <LanguageReportButton mode="add" animeTitle={input.trim()} />
        <GalleryVideos />
        <LanguageReportButton animeTitle={input.trim()} />
      </div>

      {open && (
        <section className="mt-3 space-y-4 rounded-2xl border border-border bg-card p-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Préférence</p>
            <div className="flex flex-wrap gap-2">
              {PREFS.map((p) => (
                <button key={p.v} className="chip" data-active={settings.preference === p.v} onClick={() => update({ preference: p.v })}>
                  {p.l}
                </button>
              ))}
            </div>
          </div>
          <label className="flex items-center justify-between gap-3 text-sm">
            <span>Afficher les titres à langue non confirmée</span>
            <input
              type="checkbox"
              className="h-5 w-5 accent-primary"
              checked={settings.showUnconfirmed}
              onChange={(e) => update({ showUnconfirmed: e.target.checked })}
            />
          </label>
        </section>
      )}

      <section className="mt-5">
        {isLoading && <p className="text-sm text-muted-foreground">Chargement…</p>}
        {error && <p className="text-sm text-destructive">{(error as Error).message}</p>}
        {data && visible.length === 0 && (
          <p className="rounded-xl bg-muted p-4 text-sm text-muted-foreground">
            Aucun titre avec français confirmé pour cette recherche.
          </p>
        )}
        <ul className="space-y-3">
          {visible.map(({ a, status }) => (
            <li key={a.mal_id}>
              <Link
                to="/anime/$id"
                params={{ id: String(a.mal_id) }}
                className="flex gap-3 rounded-2xl border border-border bg-card p-2.5 transition hover:border-primary/50"
              >
                <img
                  src={a.images.webp?.image_url}
                  alt={a.title}
                  loading="lazy"
                  className="h-28 w-20 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 py-1">
                  <h2 className="break-words text-sm font-semibold">{a.title_english || a.title}</h2>
                  <p className="text-xs text-muted-foreground">
                    {[a.year, a.episodes && `${a.episodes} ép.`, a.score && `★ ${a.score}`].filter(Boolean).join(" · ")}
                  </p>
                  <div className="mt-2 space-y-1">
                    {status.kind === "unconfirmed" ? (
                      <LangBadge label="Langue non confirmée" />
                    ) : (
                      status.offers.map((o) => (
                        <div key={o.platform} className="flex flex-wrap items-center gap-1">
                          <span className="text-[11px] font-semibold text-muted-foreground">{o.platform}</span>
                          {offerBadges(o).map((b) => (
                            <LangBadge key={b} label={b} />
                          ))}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
        {data && hidden > 0 && (
          <p className="mt-4 text-center text-xs text-muted-foreground">
            {hidden} titre{hidden > 1 ? "s" : ""} masqué{hidden > 1 ? "s" : ""} (français non confirmé)
          </p>
        )}
      </section>
      <footer className="mt-6 space-y-2 border-t border-border pt-4 text-xs text-muted-foreground">
        <p>Langues relevées sur les fiches officielles ADN le 5 décembre 2026. Disponibilité variable selon les saisons et les épisodes.</p>
        <p>Correspondances des titres : <a className="underline" href="https://github.com/manami-project/anime-offline-database" target="_blank" rel="noreferrer">anime-offline-database</a> · <a className="underline" href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noreferrer">ODbL 1.0</a>.</p>
      </footer>
    </main>
  );
}
