const HEADINGS = {
  likely: "Likely sponsorable",
  check: "Check further",
  unlikely: "Unlikely",
};

export default function ResultCard({ result }) {
  return (
    <section className="verdict-card" aria-labelledby="verdict-heading">
      <h2 id="verdict-heading">{HEADINGS[result.verdict]}</h2>
      <ul>
        {result.reasons.map((reason) => (
          <li key={reason.text}>{reason.text}</li>
        ))}
      </ul>
    </section>
  );
}
