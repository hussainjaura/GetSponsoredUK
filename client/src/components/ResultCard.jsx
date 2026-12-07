import { useEffect, useRef } from "react";
import VerdictBadge from "./VerdictBadge.jsx";
import DataDates from "./DataDates.jsx";

const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 });

const REASON_ICONS = { ok: "✅", warn: "⚠️", bad: "❌" };
const REASON_LABELS = { ok: "Good", warn: "Check", bad: "Problem" };

function SalaryDetails({ comparison }) {
  const { best, annual } = comparison;
  if (!best) return null;

  return (
    <>
      <h3>Salary</h3>
      <dl className="verdict-card__details">
        <dt>Salary in the ad (yearly)</dt>
        <dd>{gbp.format(annual)}</dd>
        <dt>Minimum for this job</dt>
        <dd>
          {gbp.format(best.required)} ({best.label.toLowerCase()})
        </dd>
        <dt>Made up of</dt>
        <dd>
          at least {gbp.format(best.threshold)} overall
          {best.goingRate ? ` and the ${gbp.format(best.goingRate)} going rate` : ", plus the going rate for the pay band"}
        </dd>
      </dl>
    </>
  );
}

function SponsorDetails({ sponsor }) {
  const place = [sponsor.townCity, sponsor.county].filter(Boolean).join(", ");
  return (
    <>
      <h3>Sponsor</h3>
      <dl className="verdict-card__details">
        <dt>Name on the register</dt>
        <dd>
          {sponsor.organisationName}
          {place && ` (${place})`}
        </dd>
        <dt>Type &amp; rating</dt>
        <dd>{sponsor.typeRatings.join(", ") || "Not listed"}</dd>
      </dl>
    </>
  );
}

export default function ResultCard({ result }) {
  const heading = useRef(null);

  // moves keyboard and screen reader users straight to the new result:
  useEffect(() => {
    heading.current?.focus();
  }, [result]);

  return (
    <section className={`verdict-card verdict-card--${result.verdict}`} aria-labelledby="verdict-heading">
      <h2 id="verdict-heading" tabIndex={-1} ref={heading}>
        Our verdict
      </h2>
      <VerdictBadge verdict={result.verdict} />

      <ul className="verdict-card__reasons">
        {result.reasons.map((reason) => (
          <li key={reason.text}>
            <span aria-hidden="true">{REASON_ICONS[reason.level]}</span>
            <span className="visually-hidden">{REASON_LABELS[reason.level]}: </span>
            {reason.text}
          </li>
        ))}
      </ul>

      {result.sponsor && <SponsorDetails sponsor={result.sponsor} />}
      <SalaryDetails comparison={result.salaryComparison} />

      <p className="verdict-card__sources">
        Check it yourself:{" "}
        <a href="https://www.gov.uk/government/publications/register-of-licensed-sponsors-workers">sponsor register</a>
        {result.occupation && (
          <>
            {" · "}
            <a href={result.occupation.sourceUrl}>going rate for {result.occupation.socCode}</a>
          </>
        )}
        {" · "}
        <a href="https://www.gov.uk/skilled-worker-visa/your-job">Skilled Worker salary rules</a>
      </p>
      <p className="hint">This is guidance only, not immigration advice. Always confirm with the employer.</p>
      <DataDates />
    </section>
  );
}
