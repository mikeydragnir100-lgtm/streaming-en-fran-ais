// Règle "Français garanti" : un titre n'est affiché que si une plateforme
// confirme une VF ou des sous-titres français.

export type Lang = "fr" | "ja" | "en" | "ko" | "zh" | "es" | "de";

export const LANG_LABEL: Record<Lang, string> = {
  fr: "français",
  ja: "japonais",
  en: "anglais",
  ko: "coréen",
  zh: "chinois",
  es: "espagnol",
  de: "allemand",
};

const VO_ADJ: Record<Lang, string> = {
  fr: "française",
  ja: "japonaise",
  en: "anglaise",
  ko: "coréenne",
  zh: "chinoise",
  es: "espagnole",
  de: "allemande",
};

export interface PlatformOffer {
  platform: string;
  url: string;
  audio: Lang[];
  subs: Lang[];
  sourceUrl?: string;
  verifiedAt?: string;
  region?: string;
}

export type Preference = "vf" | "vostfr" | "en-subfr";
export type AudioFilter = "all" | Lang;

export interface Settings {
  preference: Preference;
  showUnconfirmed: boolean;
  audio: AudioFilter;
}

export const DEFAULT_SETTINGS: Settings = {
  preference: "vf",
  showUnconfirmed: false,
  audio: "all",
};

/** Combinaisons audio lisibles en français pour une offre de plateforme. */
export function offerBadges(offer: PlatformOffer): string[] {
  const badges: string[] = [];
  for (const a of offer.audio) {
    if (a === "fr") badges.push("VF");
    else if (offer.subs.includes("fr")) badges.push(`VO ${VO_ADJ[a]} + sous-titres FR`);
  }
  return badges;
}

export function isFrenchOk(offer: PlatformOffer): boolean {
  return offer.audio.includes("fr") || offer.subs.includes("fr");
}

/** L'offre propose-t-elle l'audio demandé dans une forme compréhensible en français ? */
function matchesAudio(offer: PlatformOffer, audio: AudioFilter): boolean {
  if (audio === "all") return isFrenchOk(offer);
  if (!offer.audio.includes(audio)) return false;
  return audio === "fr" || offer.subs.includes("fr");
}

export type TitleStatus =
  | { kind: "confirmed"; offers: PlatformOffer[] }
  | { kind: "unconfirmed" };

/**
 * offers === undefined  -> aucune info de langue (non confirmée)
 * offers === []/sans FR -> confirmé sans français : toujours masqué
 * Retourne null si le titre doit être masqué.
 */
export function evaluateTitle(
  offers: PlatformOffer[] | undefined,
  settings: Settings,
): TitleStatus | null {
  if (offers === undefined) {
    if (!settings.showUnconfirmed || settings.audio !== "all") return null;
    return { kind: "unconfirmed" };
  }
  const kept = offers.filter((o) => matchesAudio(o, settings.audio));
  if (kept.length === 0) return null;
  return { kind: "confirmed", offers: kept };
}

/** Rang de tri selon la préférence (plus petit = affiché en premier). */
export function preferenceRank(status: TitleStatus, preference: Preference): number {
  if (status.kind === "unconfirmed") return 3;
  const o = status.offers;
  const hasVF = o.some((x) => x.audio.includes("fr"));
  const hasVOST = o.some((x) => x.subs.includes("fr") && x.audio.some((a) => a !== "fr" && a !== "en"));
  const hasEN = o.some((x) => x.subs.includes("fr") && x.audio.includes("en"));
  const hit = preference === "vf" ? hasVF : preference === "vostfr" ? hasVOST : hasEN;
  return hit ? 0 : 1;
}
