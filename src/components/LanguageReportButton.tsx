import { useState } from "react";
import { CheckCircle2, Flag, LoaderCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { languageReportSchema } from "@/lib/language-report";

export function LanguageReportButton({ animeId, animeTitle = "" }: { animeId?: number; animeTitle?: string }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(animeTitle);
  const [platform, setPlatform] = useState("");
  const [format, setFormat] = useState("vf");
  const [source, setSource] = useState("");
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const fieldClass = "mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-1 focus-visible:ring-ring";

  return (
    <Dialog open={open} onOpenChange={(value) => {
      if (busy) return;
      setOpen(value);
      if (value) { setTitle(animeTitle); setSent(false); setError(""); }
    }}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="max-w-full whitespace-normal text-muted-foreground"><Flag /> Signaler une langue manquante</Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-lg">
        <DialogHeader>
          <DialogTitle>Signaler une langue manquante</DialogTitle>
          <DialogDescription>VF ou sous-titres français disponibles sur une plateforme, mais absents du catalogue.</DialogDescription>
        </DialogHeader>
        {sent ? (
          <div className="space-y-4" role="status">
            <CheckCircle2 className="h-8 w-8 text-primary" />
            <p className="font-semibold">Signalement enregistré</p>
            <p className="text-sm text-muted-foreground">Merci ! Il reste à vérifier avant toute modification des langues affichées.</p>
            <Button onClick={() => setOpen(false)}>Fermer</Button>
          </div>
        ) : (
          <form className="space-y-4" onSubmit={async (event) => {
            event.preventDefault();
            if (busy) return;
            const parsed = languageReportSchema.safeParse({ anime_id: animeId ?? null, anime_title: title, platform, french_format: format, source_url: source, details });
            if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Vérifiez les informations saisies."); return; }
            setBusy(true); setError("");
            try {
              const { error: insertError } = await supabase.from("language_reports").insert(parsed.data);
              if (insertError) throw insertError;
              setSent(true); setPlatform(""); setSource(""); setDetails("");
            } catch {
              setError("Envoi impossible pour le moment. Vos informations sont conservées ici ; réessayez.");
            } finally { setBusy(false); }
          }}>
            <label className="block text-sm">Anime<input required value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} className={fieldClass} /></label>
            <label className="block text-sm">Plateforme<input required value={platform} onChange={(e) => setPlatform(e.target.value)} maxLength={80} placeholder="ADN, Netflix, Crunchyroll…" className={fieldClass} /></label>
            <fieldset>
              <legend className="mb-2 text-sm">Français disponible</legend>
              <div className="flex flex-wrap gap-4 text-sm">
                {[["vf", "VF"], ["vostfr", "Sous-titres FR"], ["both", "Les deux"]].map(([value, label]) => (
                  <label key={value} className="flex items-center gap-2"><input type="radio" name="french-format" value={value} checked={format === value} onChange={(e) => setFormat(e.target.value)} className="accent-primary" />{label}</label>
                ))}
              </div>
            </fieldset>
            <label className="block text-sm">Lien justificatif<input required type="url" value={source} onChange={(e) => setSource(e.target.value)} maxLength={1000} placeholder="https://…" className={fieldClass} /></label>
            <label className="block text-sm">Saison, épisodes ou précisions (facultatif)<textarea value={details} onChange={(e) => setDetails(e.target.value)} maxLength={1000} rows={3} className="mt-1 w-full rounded-md border border-input bg-background p-3 text-sm outline-none focus-visible:ring-1 focus-visible:ring-ring" /></label>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <Button type="submit" disabled={busy} className="w-full">{busy ? <LoaderCircle className="animate-spin" /> : <Send />}{busy ? "Envoi…" : "Envoyer le signalement"}</Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}