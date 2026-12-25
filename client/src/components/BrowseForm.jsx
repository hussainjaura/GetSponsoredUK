import { useState } from "react";

export default function BrowseForm({ initialTown, initialWord, onBrowse, loading }) {
  const [town, setTown] = useState(initialTown);
  const [word, setWord] = useState(initialWord);
  const tooShort = town.trim().length < 2;

  function handleSubmit(event) {
    event.preventDefault();
    if (!tooShort) onBrowse({ town: town.trim(), word: word.trim() });
  }

  return (
    <form className="browse-form" onSubmit={handleSubmit} role="search">
      <div className="field">
        <label htmlFor="browse-town">Town or city</label>
        <input id="browse-town" value={town} onChange={(e) => setTown(e.target.value)} placeholder="e.g. Leeds" maxLength={100} />
      </div>
      <div className="field">
        <label htmlFor="browse-word">Word in the company name (optional)</label>
        <p className="hint" id="browse-word-hint">
          The register doesn’t list industries, but a word like software, care or accountants narrows it down.
        </p>
        <input
          id="browse-word"
          value={word}
          onChange={(e) => setWord(e.target.value)}
          aria-describedby="browse-word-hint"
          maxLength={100}
        />
      </div>
      <button type="submit" disabled={tooShort || loading}>
        {loading ? "Loading..." : "Show sponsors"}
      </button>
    </form>
  );
}
