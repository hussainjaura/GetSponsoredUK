import { Link, useNavigate, useSearchParams } from "react-router-dom";
import BrowseForm from "../components/BrowseForm.jsx";
import PageLinks from "../components/PageLinks.jsx";
import SponsorResultCard from "../components/SponsorResultCard.jsx";
import Disclaimer from "../components/Disclaimer.jsx";
import useBrowseSponsors from "../hooks/useBrowseSponsors.js";
import usePageTitle from "../hooks/usePageTitle.js";
import { browseLink, readBrowseLink } from "../utils/browseLink.js";

const POPULAR_CITIES = ["London", "Manchester", "Birmingham", "Leeds", "Glasgow", "Edinburgh", "Bristol", "Cardiff"];

export default function Browse() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { town, word, page } = readBrowseLink(params);
  const { data, error, loading } = useBrowseSponsors({ town, word, page });
  usePageTitle(town ? `Visa sponsors in ${town}` : "Browse sponsors by city");

  const filterText = word ? ` with “${word}” in the name` : "";

  return (
    <main id="main" tabIndex={-1} className="container">
      <h1>Browse sponsors by city</h1>
      <p>See every company in a town or city that’s licensed to sponsor Skilled Worker visas.</p>

      {/* the key resets the boxes when the link changes, e.g. after tapping a city or going back: */}
      <BrowseForm
        key={`${town}|${word}`}
        initialTown={town}
        initialWord={word}
        loading={loading}
        onBrowse={(choice) => navigate(browseLink(choice))}
      />

      {!town && (
        <section aria-labelledby="popular-cities-heading">
          <h2 id="popular-cities-heading" className="small-heading">
            Popular cities
          </h2>
          <ul className="city-links">
            {POPULAR_CITIES.map((city) => (
              <li key={city}>
                <Link to={browseLink({ town: city })}>{city}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-live="polite" className="results">
        {loading && <p>Loading sponsors…</p>}
        {error && <p className="message message--error">{error}</p>}

        {data?.total === 0 && (
          <p className="message">
            No Skilled Worker sponsors found in “{town}”{filterText}. Check the spelling, try a bigger town nearby
            {word && ", or clear the word filter"}.
          </p>
        )}

        {data?.total > 0 && (
          <h2>
            {data.total.toLocaleString("en-GB")} sponsor{data.total === 1 ? "" : "s"} in {town}
            {filterText}
          </h2>
        )}

        {data?.total > 0 && data.results.length === 0 && (
          <p className="message">
            There’s nothing on this page. <Link to={browseLink({ town, word })}>Go to the first page</Link>
          </p>
        )}
      </section>

      {/* kept out of the live section so screen readers don't read all 20 companies at once: */}
      {data?.results.length > 0 && (
        <>
          <ul className="result-list">
            {data.results.map((sponsor) => (
              <SponsorResultCard key={`${sponsor.organisationName}|${sponsor.townCity}|${sponsor.county}`} sponsor={sponsor} />
            ))}
          </ul>
          <PageLinks town={town} word={word} page={page} totalPages={data.totalPages} />
          <p className="hint">
            The town is the one the company gave the Home Office, often its head office, so it may hire in other places
            too.
          </p>
        </>
      )}

      <Disclaimer />
    </main>
  );
}
