import { useState } from "react";

export default function SearchBox({ onSearch, loading }) {
  const [query, setQuery] = useState("");
  const tooShort = query.trim().length < 2;

  function handleSubmit(event) {
    event.preventDefault();
    if (!tooShort) onSearch(query.trim());
  }

  return (
    <form className="search-box" onSubmit={handleSubmit} role="search">
      <label htmlFor="company-search">Company name</label>
      <div className="search-box__row">
        <input
          id="company-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. Barclays, Deloitte, NHS"
          maxLength={100}
          autoComplete="off"
        />
        <button type="submit" disabled={tooShort || loading}>
          {loading ? "Checking..." : "Check"}
        </button>
      </div>
    </form>
  );
}
