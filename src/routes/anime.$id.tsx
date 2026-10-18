import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { fetchAnime, LANGUAGE_DB } from "@/lib/catalog";
import { evaluateTitle, offerBadges } from "@/lib/french-guarantee";
import { useSettings } from "@/lib/settings";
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

          <h2 className="mb-2 mt-6 text-sm font-semibold">Où regarder</h2>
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
