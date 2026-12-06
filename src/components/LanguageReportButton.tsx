import { useState } from "react";
import { CheckCircle2, Flag, LoaderCircle, Plus, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { animeProposalSchema, languageReportSchema } from "@/lib/language-report";

export function LanguageReportButton({ animeId, animeTitle = "", mode = "report" }: { animeId?: number; animeTitle?: string; mode?: "report" | "add" }) {
  const adding = mode === "add";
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
        <Button variant={adding ? "outline" : "ghost"} size="sm" className="max-w-full whitespace-normal">{adding ? <Plus /> : <Flag />}{adding ? "Ajouter un animé" : "Signaler une langue manquante"}</Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-lg">
        <DialogHeader>
          <DialogTitle>{adding ? "Ajouter un animé" : "Signaler une langue manquante"}</DialogTitle>
          <DialogDescription>{adding ? "Proposez un titre avec sa plateforme et un lien attestant la VF ou les sous-titres français. Il restera masqué jusqu’à vérification de la source." : "VF ou sous-titres français disponibles sur une plateforme, mais absents du catalogue."}</DialogDescription>
        </DialogHeader>
        {sent ? (
          <div className="space-y-4" role="status">
            <CheckCircle2 className="h-8 w-8 text-primary" />
            <p className="font-semibold">{adding ? "Proposition d’animé enregistrée" : "Signalement enregistré"}</p>
            <p className="text-sm text-muted-foreground">{adding ? "La proposition a été reçue. Le titre n’est pas encore ajouté au catalogue : sa disponibilité en français doit d’abord être vérifiée sur cette plateforme." : "Merci ! Il reste à vérifier avant toute modification des langues affichées."}</p>
            <Button onClick={() => setOpen(false)}>Fermer</Button>
          </div>
        ) : (
          <form className="space-y-4" onSubmit={async (event) => {
            event.preventDefault();
            if (busy) return;
            const parsed = (adding ? animeProposalSchema : languageReportSchema).safeParse({ anime_id: adding ? null : animeId ?? null, anime_title: title, platform, french_format: format, source_url: source, details });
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
            <Button type="submit" disabled={busy} className="w-full">{busy ? <LoaderCircle className="animate-spin" /> : <Send />}{busy ? "Envoi…" : adding ? "Proposer cet animé" : "Envoyer le signalement"}</Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}