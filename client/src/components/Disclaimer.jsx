import DataDates from "./DataDates.jsx";

export default function Disclaimer() {
  return (
    <aside className="disclaimer">
      <p>
        This is guidance only, not immigration advice. Always confirm with the employer and official
        gov.uk guidance.
      </p>
      <p>
        Sources:{" "}
        <a href="https://www.gov.uk/government/publications/register-of-licensed-sponsors-workers">
          Register of licensed sponsors
        </a>{" "}
        · <a href="https://www.gov.uk/skilled-worker-visa">Skilled Worker visa guidance</a>
      </p>
      <DataDates />
    </aside>
  );
}
