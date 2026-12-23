import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import JobAdForm from "../components/JobAdForm.jsx";
import JobAdFields from "../components/JobAdFields.jsx";
import SponsorResultCard from "../components/SponsorResultCard.jsx";
import VerdictForm from "../components/VerdictForm.jsx";
import ResultCard from "../components/ResultCard.jsx";
import Disclaimer from "../components/Disclaimer.jsx";
import useJobAdReader from "../hooks/useJobAdReader.js";
import useSponsorSearch from "../hooks/useSponsorSearch.js";
import useVerdict from "../hooks/useVerdict.js";
import usePageTitle from "../hooks/usePageTitle.js";
import { jobFromLink } from "../utils/jobFromLink.js";

export default function JobAdChecker() {
  usePageTitle("Check a job ad");
  const [params] = useSearchParams();
  // only read once, after that the fields belong to the user:
  const [linkedJob] = useState(() => jobFromLink(params));
  const { fields, salaryInfo, salaryCompetitive, loading, error, read, updateField } = useJobAdReader(linkedJob);
  const sponsors = useSponsorSearch();
  const verdict = useVerdict();
  const noMatches = sponsors.searchedFor && !sponsors.loading && sponsors.results.length === 0;

  function handleFieldChange(name, value) {
    updateField(name, value);
    verdict.clear();
  }

  return (
    <main id="main" tabIndex={-1} className="container">
      <h1>Check a job ad</h1>
      {linkedJob ? (
        <>
          <p>We’ve filled in the job you were looking at. Check it’s right, then run the check.</p>
          <details className="paste-instead">
            <summary>Paste the whole job ad instead</summary>
            <JobAdForm onRead={read} loading={loading} />
          </details>
        </>
      ) : (
        <>
          <p>Paste a job ad and we’ll pull out the company, job title and salary for you.</p>
          <JobAdForm onRead={read} loading={loading} />
        </>
      )}

      <section aria-live="polite" className="results">
        {error && <p className="message message--error">{error}</p>}

        {fields && (
          <JobAdFields
            fields={fields}
            salaryInfo={salaryInfo}
            salaryCompetitive={salaryCompetitive}
            onChange={handleFieldChange}
            onCheckCompany={() => sponsors.search(fields.companyName.trim())}
          />
        )}

        {fields && <VerdictForm fields={fields} onCheck={verdict.check} loading={verdict.loading} />}

        {verdict.error && <p className="message message--error">{verdict.error}</p>}
        {verdict.result && <ResultCard result={verdict.result} />}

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
