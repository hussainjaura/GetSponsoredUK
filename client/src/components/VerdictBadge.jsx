// icon, colour and words together so the verdict never relies on colour alone:
const BADGES = {
  likely: { icon: "🟢", label: "Likely sponsorable" },
  check: { icon: "🟠", label: "Check further" },
  unlikely: { icon: "🔴", label: "Unlikely" },
};

export default function VerdictBadge({ verdict }) {
  const badge = BADGES[verdict] || BADGES.check;
  return (
    <p className={`verdict-badge verdict-badge--${verdict}`}>
      <span aria-hidden="true">{badge.icon}</span> {badge.label}
    </p>
  );
}
