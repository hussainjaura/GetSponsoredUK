import { Link } from "react-router-dom";
import SearchBox from "../components/SearchBox.jsx";
import SponsorResultCard from "../components/SponsorResultCard.jsx";
import Disclaimer from "../components/Disclaimer.jsx";
import useSponsorSearch from "../hooks/useSponsorSearch.js";
import usePageTitle from "../hooks/usePageTitle.js";

export default function Home() {
  usePageTitle();
  const { results, searchedFor, loading, error, search } = useSponsorSearch();
  const noMatches = searchedFor && !loading && results.length === 0;

  return (
    <main id="main" tabIndex={-1} className="container">
      <header>
        <h1>GetSponsoredUK</h1>
        <p>Check in seconds if a UK company is a licensed sponsor for the Skilled Worker visa. Free, always.</p>
      </header>

      <SearchBox onSearch={search} loading={loading} />

      <p className="job-ad-link">
        Looking at a job? <Link to="/check-job-ad">Paste the job ad instead</Link> and we’ll pull out the company and salary.
      </p>

      {/* aria-live so screen readers hear the results arrive: */}
      <section aria-live="polite" className="results">
        {error && <p className="message message--error">{error}</p>}

        {noMatches && (
          <p className="message">
            No licensed sponsors found for “{searchedFor}”. Check the spelling, or try the company’s legal
            name (it’s often in the job ad footer or on Companies House).
          </p>
        )}

        {results.length > 0 && (
          <>
            <h2>
              {results.length} match{results.length === 1 ? "" : "es"} for “{searchedFor}”
            </h2>
            <ul className="result-list">
              {results.map((sponsor) => (
                <SponsorResultCard key={`${sponsor.organisationName}|${sponsor.townCity}|${sponsor.county}`} sponsor={sponsor} />
              ))}
            </ul>
          </>
        )}
      </section>

      <Disclaimer />
    </main>
  );
}
