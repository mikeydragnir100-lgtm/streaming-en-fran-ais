import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ExternalLink, Play, Plus, Trash2 } from "lucide-react";
import { fetchAnime, fetchAnimeTrailer, LANGUAGE_DB, YOUTUBE_EPISODES } from "@/lib/catalog";
import { useState } from "react";
import { evaluateTitle, offerBadges } from "@/lib/french-guarantee";
import { useSettings } from "@/lib/settings";
import { useMyVideos } from "@/lib/my-videos";
import { LangBadge } from "@/components/LangBadge";
import { LanguageReportButton } from "@/components/LanguageReportButton";
import { GalleryVideos } from "@/components/GalleryVideos";

export const Route = createFileRoute("/anime/$id")({
  head: () => ({
    meta: [
      { title: "Fiche anime — Animé VF" },
      { name: "description", content: "Plateformes et langues disponibles (VF, sous-titres FR) pour cet anime." },
      { property: "og:title", content: "Fiche anime — Animé VF" },
      { property: "og:description", content: "Où regarder cet anime en français." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AnimePage,
});

function AnimePage() {
  const { id } = Route.useParams();
  const [settings] = useSettings();
  const { data: a, isLoading, error } = useQuery({
    queryKey: ["anime-full", id],
    queryFn: () => fetchAnime(Number(id)),
  });
  const { videos: myVideos, add: addVideo, remove: removeVideo } = useMyVideos(Number(id));
  const { data: trailerId } = useQuery({
    queryKey: ["anime-trailer", id],
    queryFn: () => fetchAnimeTrailer(Number(id)),
    enabled: !!a && a.trailer === undefined,
    staleTime: 60 * 60_000,
  });
  const episodes = [...(YOUTUBE_EPISODES[Number(id)] ?? []), ...myVideos];
  const [current, setCurrent] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [addError, setAddError] = useState<string | null>(null);
  const videoId = current ?? episodes[0]?.youtubeId ?? a?.trailer?.youtube_id ?? trailerId ?? null;
  const status = evaluateTitle(LANGUAGE_DB[Number(id)], { ...settings, audio: "all" });

  return (
    <main className="mx-auto max-w-2xl px-4 pb-16 pt-4">
      <Link to="/" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground">
        <ArrowLeft className="h-4 w-4" /> Retour
      </Link>
      <div className="mb-4"><LanguageReportButton animeId={Number(id)} animeTitle={a?.title_english || a?.title || ""} /></div>
      {isLoading && <p className="text-sm text-muted-foreground">Chargement…</p>}
      {error && <p className="text-sm text-destructive">{(error as Error).message}</p>}
      {a && !status && (
        <p className="rounded-xl bg-muted p-4 text-sm text-muted-foreground">
          Ce titre est masqué : aucune VF ni sous-titres français confirmés.
        </p>
      )}
      {a && status && (
        <article>
          {videoId && (
            <div className="mb-4 overflow-hidden rounded-2xl border border-border bg-card">
              <div className="aspect-video">
                <iframe
                  key={videoId}
                  src={`https://www.youtube-nocookie.com/embed/${videoId}?playsinline=1&hl=fr&cc_lang_pref=fr&cc_load_policy=1`}
                  title={a.title}
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                  className="h-full w-full"
                />
              </div>
              {episodes.length === 0 && (
                <p className="px-3 py-2 text-xs text-muted-foreground">Bande-annonce officielle</p>
              )}
            </div>
          )}
          {episodes.length > 0 && (
            <div className="mb-5 space-y-2">
              <h2 className="text-sm font-semibold">Épisodes et vidéos</h2>
              {episodes.map((e) => {
                const mine = myVideos.some((v) => v.youtubeId === e.youtubeId);
                return (
                  <div key={e.youtubeId}
                    data-active={videoId === e.youtubeId}
                    className="flex w-full items-center gap-3 rounded-xl border border-border bg-card p-3 data-[active=true]:border-primary">
                    <button onClick={() => setCurrent(e.youtubeId)} className="flex flex-1 items-center gap-3 text-left">
                      <Play className="h-4 w-4 text-primary" />
                      <span className="flex-1 text-sm">{e.title}</span>
                      <LangBadge label={e.lang} />
                    </button>
                    {mine && (
                      <button onClick={() => removeVideo(e.youtubeId)} aria-label="Supprimer cette vidéo"
                        className="text-muted-foreground hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <section className="mb-6 space-y-2 rounded-2xl border border-border bg-card p-4">
            <h2 className="text-sm font-semibold">Ajouter ma vidéo</h2>
            <GalleryVideos animeId={Number(id)} />
            <p className="text-xs text-muted-foreground">
              Collez un lien YouTube (épisode, extrait…) : il sera lu ici même.
            </p>
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Titre (ex. Épisode 1 VF)"
              maxLength={100}
              className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none placeholder:text-muted-foreground"
            />
            <div className="flex gap-2">
              <input
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=…"
                maxLength={300}
                className="h-10 flex-1 rounded-xl border border-input bg-background px-3 text-sm outline-none placeholder:text-muted-foreground"
              />
              <button
                onClick={() => {
                  const err = addVideo(newTitle, newUrl, "Ma vidéo");
                  setAddError(err);
                  if (!err) {
                    setNewTitle("");
                    setNewUrl("");
                  }
                }}
                aria-label="Ajouter la vidéo"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            {addError && <p className="text-xs text-destructive">{addError}</p>}
          </section>
          <div className="flex gap-4">
            <img src={a.images.webp?.large_image_url} alt={a.title} className="w-32 shrink-0 rounded-2xl object-cover" />
            <div className="min-w-0">
              <h1 className="break-words text-xl font-extrabold leading-tight">{a.title_english || a.title}</h1>
              <p className="mt-1 text-xs text-muted-foreground">
                {[a.year, a.episodes && `${a.episodes} épisodes`, a.score && `★ ${a.score}`].filter(Boolean).join(" · ")}
              </p>
              <div className="mt-2 flex flex-wrap gap-1">
                {a.genres?.map((g) => (
                  <span key={g.name} className="rounded-full bg-secondary px-2 py-0.5 text-[11px]">{g.name}</span>
                ))}
              </div>
            </div>
          </div>

          <h2 className="mb-2 mt-6 text-sm font-semibold">Regarder la série complète</h2>
          <div className="space-y-2">
            {status.kind === "confirmed"
              ? status.offers.map((o) => (
                  <div key={o.platform} className="rounded-xl border border-border bg-card p-3">
                    <a href={o.url} target="_blank" rel="noreferrer" className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold">{o.platform}</p>
                        <div className="mt-1 flex flex-wrap gap-1">
                          {offerBadges(o).map((b) => <LangBadge key={b} label={b} />)}
                        </div>
                      </div>
                      <ExternalLink className="h-4 w-4 shrink-0 text-primary" />
                    </a>
                    {o.sourceUrl && <p className="mt-3 text-xs text-muted-foreground"><a href={o.sourceUrl} target="_blank" rel="noreferrer" className="underline">Source officielle</a> · France · {o.verifiedAt ? new Date(`${o.verifiedAt}T00:00:00Z`).toLocaleDateString("fr-FR", { timeZone: "UTC" }) : ""}</p>}
                    <p className="mt-1 text-xs text-muted-foreground">Les langues peuvent varier selon la saison et l’épisode.</p>
                  </div>
                ))
              : (a.streaming?.length ? a.streaming : [{ name: "Plateforme inconnue", url: "" }]).map((s) => (
                  <a key={s.name} href={s.url || undefined} target="_blank" rel="noreferrer"
                    className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-3">
                    <div>
                      <p className="text-sm font-semibold">{s.name}</p>
                      <div className="mt-1"><LangBadge label="Langue non confirmée" /></div>
                    </div>
                    {s.url && <ExternalLink className="h-4 w-4 text-muted-foreground" />}
                  </a>
                ))}
          </div>

          {a.synopsis && <p className="mt-6 text-sm leading-relaxed text-muted-foreground">{a.synopsis}</p>}
        </article>
      )}
    </main>
  );
}
