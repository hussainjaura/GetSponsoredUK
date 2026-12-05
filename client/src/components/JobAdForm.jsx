import { useState } from "react";

const MIN_LENGTH = 20;

export default function JobAdForm({ onRead, loading }) {
  const [text, setText] = useState("");
  const tooShort = text.trim().length < MIN_LENGTH;

  function handleSubmit(event) {
    event.preventDefault();
    if (!tooShort) onRead(text.trim());
  }

  return (
    <form className="job-ad-form" onSubmit={handleSubmit}>
      <label htmlFor="job-ad-text">Paste the whole job ad</label>
      <p className="hint" id="job-ad-hint">
        Copy everything from LinkedIn, Indeed or the company site, including the title and salary.
      </p>
      <textarea
        id="job-ad-text"
        aria-describedby="job-ad-hint"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={10}
        maxLength={20000}
      />
      <button type="submit" disabled={tooShort || loading}>
        {loading ? "Reading..." : "Read the ad"}
      </button>
    </form>
  );
}
