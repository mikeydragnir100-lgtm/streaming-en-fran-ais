import { z } from "zod";

export const languageReportSchema = z.object({
  anime_id: z.number().int().positive().nullable(),
  anime_title: z.string().trim().min(1, "Indiquez le titre de l’anime.").max(200),
  platform: z.string().trim().min(1, "Indiquez la plateforme.").max(80),
  french_format: z.enum(["vf", "vostfr", "both"]),
  source_url: z.string().trim().url("Indiquez un lien valide vers la plateforme.").max(1000).refine((url) => url.startsWith("https://"), "Le lien doit commencer par https://."),
  details: z.string().trim().max(1000),
});

// Visitor proposals never become verified catalogue offers automatically.
export const animeProposalSchema = languageReportSchema.extend({
  anime_id: z.null(),
  status: z.literal("pending").default("pending"),
});