import { useEffect, useRef, useState } from "react";
import { Film, Loader2, Play, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { LangBadge } from "@/components/LangBadge";
import { deleteGalleryVideo, importGalleryVideo, listGalleryVideos, type GalleryVideo } from "@/lib/gallery-videos";

export function GalleryVideos({ animeId = null }: { animeId?: number | null }) {
  const [open, setOpen] = useState(false);
  const [videos, setVideos] = useState<GalleryVideo[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [playError, setPlayError] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const selected = videos.find((video) => video.id === selectedId);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    listGalleryVideos(animeId).then((items) => {
      if (!cancelled) setVideos(items);
    }).catch(() => {
      if (!cancelled) setError("Les vidéos enregistrées sont inaccessibles. Vérifiez que le stockage de ce navigateur est autorisé.");
    }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [open, animeId]);

  useEffect(() => {
    setPlayError(false);
    if (!selected || !open) {
      setSrc(null);
      return;
    }
    const url = URL.createObjectURL(selected.file);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [selected, open]);

  async function importFiles(files: File[]) {
    if (!files.length) return;
    setBusy(true);
    setError(null);
    const failures: string[] = [];
    let firstId: string | null = null;
    for (const file of files) {
      try {
        const video = await importGalleryVideo(file, animeId);
        firstId ??= video.id;
        setVideos((items) => [video, ...items]);
      } catch (err) {
        failures.push(`${file.name} : ${err instanceof DOMException && err.name === "QuotaExceededError"
          ? "Espace insuffisant sur cet appareil. Supprimez une vidéo puis réessayez."
          : err instanceof Error ? err.message : "Import impossible."}`);
      }
    }
    if (firstId) setSelectedId(firstId);
    if (failures.length) setError(failures.join("\n"));
    setBusy(false);
  }

  async function remove(id: string) {
    setBusy(true);
    setError(null);
    try {
      await deleteGalleryVideo(id);
      setVideos((items) => items.filter((v) => v.id !== id));
      if (selectedId === id) setSelectedId(null);
    } catch {
      setError("La suppression a échoué. Réessayez.");
    } finally { setBusy(false); }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button variant="outline" onClick={() => setOpen(true)}><Upload /> Depuis ma galerie</Button>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Mes vidéos personnelles</DialogTitle>
          <DialogDescription>Privées sur cet appareil, non ajoutées au catalogue. Langues non vérifiées. L’effacement des données du navigateur supprime ces copies.</DialogDescription>
        </DialogHeader>
        <input ref={input} type="file" accept="video/*,.mp4,.m4v,.mov,.webm,.ogv" multiple className="hidden" aria-label="Choisir des vidéos depuis ma galerie"
          onChange={(event) => {
            const files = Array.from(event.target.files ?? []);
            event.target.value = "";
            void importFiles(files);
          }} />
        <Button disabled={busy || loading} onClick={() => input.current?.click()}>
          {busy ? <Loader2 className="animate-spin" /> : <Upload />}
          {busy ? "Enregistrement…" : "Importer des vidéos"}
        </Button>
        {error && <p role="alert" className="whitespace-pre-line break-words text-sm text-destructive">{error}</p>}
        {selected && src && (
          <div className="space-y-2">
            <video key={src} src={src} controls playsInline preload="metadata" aria-label={selected.title}
              className="aspect-video w-full rounded-md bg-muted" onError={() => setPlayError(true)} />
            <p className="break-words text-sm font-semibold">{selected.title}</p>
            {playError && <p role="alert" className="text-sm text-destructive">Ce format vidéo n’est pas lisible sur cet appareil. Essayez une vidéo MP4 (H.264).</p>}
          </div>
        )}
        {loading && <p role="status" className="text-sm text-muted-foreground">Chargement des vidéos…</p>}
        {!loading && videos.length === 0 && <div className="flex items-center gap-2 py-5 text-sm text-muted-foreground"><Film /> Aucune vidéo importée.</div>}
        <ul className="space-y-2">
          {videos.map((video) => (
            <li key={video.id} className="flex items-center gap-2 rounded-md border border-border p-2">
              <Button variant="ghost" className="h-auto min-w-0 flex-1 justify-start whitespace-normal text-left" onClick={() => setSelectedId(video.id)} aria-pressed={selectedId === video.id}>
                <Play /><span className="min-w-0 break-all">{video.title}</span>
              </Button>
              <Button size="icon" variant="ghost" disabled={busy} aria-label={`Supprimer ${video.title}`} title="Supprimer la copie de cet appareil" onClick={() => void remove(video.id)}><Trash2 /></Button>
            </li>
          ))}
        </ul>
        {videos.length > 0 && <div><LangBadge label="Langue non confirmée" /></div>}
      </DialogContent>
    </Dialog>
  );
}