import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ExternalLink, Play, Plus, Trash2 } from "lucide-react";
import { fetchAnime, LANGUAGE_DB, YOUTUBE_EPISODES } from "@/lib/catalog";
import { useState } from "react";
import { evaluateTitle, offerBadges } from "@/lib/french-guarantee";
import { useSettings } from "@/lib/settings";
import { useMyVideos } from "@/lib/my-videos";
import { LangBadge } from "@/components/LangBadge";

export const Route = createFileRoute("/anime/$id")({
  head: () => ({
    meta: [
      { title: "Fiche anime — Animé VF" },
      { name: "description", content: "Plateformes et langues disponibles (VF, sous-titres FR) pour cet anime." },
      { property: "og:title", content: "Fiche anime — Animé VF" },
      { property: "og:description", content: "Où regarder cet anime en français." },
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
  const episodes = [...(YOUTUBE_EPISODES[Number(id)] ?? []), ...myVideos];
  const [current, setCurrent] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [addError, setAddError] = useState<string | null>(null);
  const videoId = current ?? episodes[0]?.youtubeId ?? a?.trailer?.youtube_id ?? null;
  const status = evaluateTitle(LANGUAGE_DB[Number(id)], { ...settings, audio: "all" });

  return (
    <main className="mx-auto max-w-2xl px-4 pb-16 pt-4">
      <Link to="/" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground">
        <ArrowLeft className="h-4 w-4" /> Retour
      </Link>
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
              <h2 className="text-sm font-semibold">Épisodes gratuits</h2>
              {episodes.map((e) => (
                <button key={e.youtubeId} onClick={() => setCurrent(e.youtubeId)}
                  data-active={videoId === e.youtubeId}
                  className="flex w-full items-center gap-3 rounded-xl border border-border bg-card p-3 text-left data-[active=true]:border-primary">
                  <Play className="h-4 w-4 text-primary" />
                  <span className="flex-1 text-sm">{e.title}</span>
                  <LangBadge label={e.lang} />
                </button>
              ))}
            </div>
          )}
          <div className="flex gap-4">
            <img src={a.images.webp?.large_image_url} alt={a.title} className="w-32 shrink-0 rounded-2xl object-cover" />
            <div>
              <h1 className="text-xl font-extrabold leading-tight">{a.title_english || a.title}</h1>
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
                  <a key={o.platform} href={o.url} target="_blank" rel="noreferrer"
                    className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-3">
                    <div>
                      <p className="text-sm font-semibold">{o.platform}</p>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {offerBadges(o).map((b) => <LangBadge key={b} label={b} />)}
                      </div>
                    </div>
                    <ExternalLink className="h-4 w-4 text-primary" />
                  </a>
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
