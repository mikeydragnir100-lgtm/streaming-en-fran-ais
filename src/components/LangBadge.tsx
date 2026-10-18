export function LangBadge({ label }: { label: string }) {
  const tone =
    label === "VF" ? "badge-vf" : label === "Langue non confirmée" ? "badge-unknown" : "badge-vo";
  return <span className={`badge ${tone}`}>{label}</span>;
}
