import { useState } from "react";
import { searchSponsors, getErrorMessage } from "../api/client.js";

// keeps the search results, loading and error state together for the home page:
export default function useSponsorSearch() {
  const [results, setResults] = useState([]);
  const [searchedFor, setSearchedFor] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function search(query) {
    setLoading(true);
    setError("");
    try {
      const data = await searchSponsors(query);
      setResults(data.results);
      setSearchedFor(data.query);
    } catch (err) {
      setResults([]);
      setSearchedFor("");
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return { results, searchedFor, loading, error, search };
}
