import { Link } from "react-router-dom";
import JobAdForm from "../components/JobAdForm.jsx";
import JobAdFields from "../components/JobAdFields.jsx";
import SponsorResultCard from "../components/SponsorResultCard.jsx";
import Disclaimer from "../components/Disclaimer.jsx";
import useJobAdReader from "../hooks/useJobAdReader.js";
import useSponsorSearch from "../hooks/useSponsorSearch.js";

export default function JobAdChecker() {
  const { fields, salaryInfo, salaryCompetitive, loading, error, read, updateField } = useJobAdReader();
  const sponsors = useSponsorSearch();
  const noMatches = sponsors.searchedFor && !sponsors.loading && sponsors.results.length === 0;

  return (
    <main className="container">
      <p>
        <Link to="/">← Search by company name instead</Link>
      </p>
      <h1>Check a job ad</h1>
      <p>Paste a job ad and we’ll pull out the company, job title and salary for you.</p>

      <JobAdForm onRead={read} loading={loading} />

      <section aria-live="polite" className="results">
        {error && <p className="message message--error">{error}</p>}

        {fields && (
          <JobAdFields
            fields={fields}
            salaryInfo={salaryInfo}
            salaryCompetitive={salaryCompetitive}
            onChange={updateField}
            onCheckCompany={() => sponsors.search(fields.companyName.trim())}
          />
        )}

        {sponsors.error && <p className="message message--error">{sponsors.error}</p>}

        {noMatches && (
          <p className="message">
            “{sponsors.searchedFor}” isn’t on the sponsor register under that name. Try the company’s legal name,
            it’s often at the bottom of the ad or on Companies House.
          </p>
        )}

        {sponsors.results.length > 0 && (
          <ul className="result-list">
            {sponsors.results.map((sponsor) => (
              <SponsorResultCard key={`${sponsor.organisationName}|${sponsor.townCity}|${sponsor.county}`} sponsor={sponsor} />
            ))}
          </ul>
        )}
      </section>

      <Disclaimer />
    </main>
  );
}
