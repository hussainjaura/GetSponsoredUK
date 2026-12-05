const FIELDS = [
  { name: "companyName", label: "Company", placeholder: "e.g. Barclays Bank UK PLC" },
  { name: "jobTitle", label: "Job title", placeholder: "e.g. Graduate Software Engineer" },
  { name: "salary", label: "Salary", placeholder: "e.g. £30,000 or £15 per hour" },
  { name: "location", label: "Location (optional)", placeholder: "e.g. London" },
];

const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 });

// explains how we read the salary, so the user can spot a mistake:
function salaryNote(salaryInfo, salaryCompetitive) {
  if (salaryCompetitive) return "The ad doesn't give a number (it says something like “competitive”). Add one if you know it.";
  if (!salaryInfo) return null;

  const notes = [`We read this as ${gbp.format(salaryInfo.annual)} a year.`];
  if (salaryInfo.max) notes.push("For a range we use the lower end.");
  if (salaryInfo.assumption) notes.push(`${salaryInfo.assumption}.`);
  if (salaryInfo.proRata || salaryInfo.partTime) notes.push("The ad mentions part time or pro rata, so the full-time figure may differ.");
  return notes.join(" ");
}

export default function JobAdFields({ fields, salaryInfo, salaryCompetitive, onChange, onCheckCompany }) {
  const note = salaryNote(salaryInfo, salaryCompetitive);
  const missing = FIELDS.filter((field) => field.name !== "location" && !fields[field.name].trim());

  return (
    <section className="job-ad-fields" aria-labelledby="fields-heading">
      <h2 id="fields-heading">Check what we found</h2>
      <p className="hint">Fix anything we got wrong before checking.</p>

      {FIELDS.map((field) => (
        <div className="field" key={field.name}>
          <label htmlFor={`field-${field.name}`}>{field.label}</label>
          <input
            id={`field-${field.name}`}
            value={fields[field.name]}
            onChange={(e) => onChange(field.name, e.target.value)}
            placeholder={field.placeholder}
            maxLength={100}
            autoComplete="off"
          />
          {field.name === "salary" && note && <p className="hint">{note}</p>}
        </div>
      ))}

      {missing.length > 0 && (
        <p className="message">
          We couldn’t find the {missing.map((field) => field.label.toLowerCase()).join(" or ")} in the ad. Please fill
          {missing.length === 1 ? " it" : " them"} in.
        </p>
      )}

      <button type="button" onClick={onCheckCompany} disabled={fields.companyName.trim().length < 2}>
        Check this company on the sponsor register
      </button>
    </section>
  );
}
