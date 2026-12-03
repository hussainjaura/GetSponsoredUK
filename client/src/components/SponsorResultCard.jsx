export default function SponsorResultCard({ sponsor }) {
  const place = [sponsor.townCity, sponsor.county].filter(Boolean).join(", ");
  const skilled = sponsor.canSponsorSkilledWorker;

  return (
    <li className="result-card">
      <h3>{sponsor.organisationName}</h3>
      {place && <p className="result-card__place">{place}</p>}

      {/* icon and text together so it doesn't rely on colour alone: */}
      <p className={`result-card__status ${skilled ? "is-yes" : "is-maybe"}`}>
        <span aria-hidden="true">{skilled ? "✅" : "⚠️"}</span>{" "}
        {skilled ? "Licensed to sponsor Skilled Worker visas" : "Licensed, but not for the Skilled Worker route"}
      </p>

      <dl className="result-card__details">
        <dt>Type &amp; rating</dt>
        <dd>{sponsor.typeRatings.join(", ") || "Not listed"}</dd>
        <dt>Routes</dt>
        <dd>{sponsor.routes.join(", ") || "Not listed"}</dd>
      </dl>
    </li>
  );
}
