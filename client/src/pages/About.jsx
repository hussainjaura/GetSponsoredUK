import Disclaimer from "../components/Disclaimer.jsx";
import useMeta from "../hooks/useMeta.js";
import usePageTitle from "../hooks/usePageTitle.js";

const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 });

// shows a threshold from the database, or a fallback while it loads:
function Amount({ value }) {
  return value ? gbp.format(value) : "the current minimum";
}

export default function About() {
  usePageTitle("About and FAQ");
  const amounts = useMeta()?.thresholds.amounts || {};

  return (
    <main id="main" tabIndex={-1} className="container about">
      <h1>About GetSponsoredUK</h1>
      <p>
        GetSponsoredUK is a free tool for international students and graduates in the UK. It helps you check, before you
        apply, whether a job could realistically sponsor you for a Skilled Worker visa. It will always be free.
      </p>

      <h2>Questions</h2>

      <details>
        <summary>What is a licensed sponsor?</summary>
        <p>
          A UK employer needs a sponsor licence from the Home Office before it can hire someone on a Skilled Worker
          visa. The Home Office publishes every licensed employer in the register of licensed sponsors. If a company
          isn’t on it, it can’t sponsor you for this job unless it gets a licence first.
        </p>
      </details>

      <details>
        <summary>Where does your sponsor data come from?</summary>
        <p>
          We download the official{" "}
          <a href="https://www.gov.uk/government/publications/register-of-licensed-sponsors-workers">
            register of licensed sponsors
          </a>{" "}
          from gov.uk and refresh it regularly. The date it was last updated is shown at the bottom of every page.
          Companies are often listed under their legal name, so “Barclays” might be “Barclays Bank UK PLC”.
        </p>
      </details>

      <details>
        <summary>How much does a sponsored job need to pay?</summary>
        <p>
          Usually at least <Amount value={amounts.general_threshold} /> a year, or the going rate for that type of job,
          whichever is higher. Every job has an official occupation code with its own going rate.
        </p>
        <p>
          Some jobs have lower minimums: jobs on the immigration salary list (
          <Amount value={amounts.salary_list_threshold} />, but still at least the going rate) and eligible health and
          education jobs on national pay scales (<Amount value={amounts.health_education_threshold} /> or the pay scale
          rate). See the{" "}
          <a href="https://www.gov.uk/skilled-worker-visa/your-job">official salary rules</a>.
        </p>
      </details>

      <details>
        <summary>What is a new entrant, and why do you ask?</summary>
        <p>New entrants can be paid less: 70% of the going rate, as long as the salary is at least <Amount value={amounts.new_entrant_threshold} /> a year. You may count as a new entrant if one of these is true:</p>
        <ul>
          <li>you’re under 26 when you apply</li>
          <li>you’re on a Student visa (bachelor’s level or above) or a Graduate visa, or were in the last 2 years</li>
          <li>you’ll be working towards a recognised professional qualification, registration or chartered status</li>
        </ul>
        <p>
          Your total time in the UK on these lower rates can’t be more than 4 years, and that includes time already
          spent on a Graduate visa. Read{" "}
          <a href="https://www.gov.uk/skilled-worker-visa/when-you-can-be-paid-less">when you can be paid less</a>{" "}
          on gov.uk.
        </p>
      </details>

      <details>
        <summary>What do the verdicts mean?</summary>
        <ul>
          <li>
            <strong>🟢 Likely sponsorable:</strong> the company is a licensed sponsor, the job looks eligible and the
            salary meets the minimum.
          </li>
          <li>
            <strong>🟠 Check further:</strong> something is missing or close, like no salary in the ad or a job code we
            weren’t sure about.
          </li>
          <li>
            <strong>🔴 Unlikely:</strong> the company isn’t a licensed sponsor, the job isn’t eligible, or the salary is
            clearly too low.
          </li>
        </ul>
      </details>

      <details>
        <summary>What doesn’t this check?</summary>
        <ul>
          <li>Whether the employer is actually willing to sponsor you, always ask them.</li>
          <li>
            The PhD salary discounts and the rules for people already on a Skilled Worker visa before July 2025, so
            those cases may show “check further” when you could qualify.
          </li>
          <li>Your personal immigration history, English language level or any other visa requirement.</li>
          <li>Job ads can be vague, so the job code we pick is a best guess. Always pick the one that fits best.</li>
        </ul>
      </details>

      <details>
        <summary>Is this legal advice?</summary>
        <p>
          No. GetSponsoredUK gives guidance based on public gov.uk data. It isn’t immigration advice. For advice on
          your situation, speak to a regulated immigration adviser or your university’s international student team.
        </p>
      </details>

      <Disclaimer />
    </main>
  );
}
