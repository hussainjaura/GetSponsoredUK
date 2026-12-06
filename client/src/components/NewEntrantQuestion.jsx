export default function NewEntrantQuestion({ value, onChange }) {
  return (
    <fieldset className="choice-group">
      <legend>Are you switching from a Student or Graduate visa, or under 26?</legend>
      <p className="hint">If so you’ll usually count as a new entrant, which has a lower minimum salary.</p>
      {[
        ["yes", "Yes"],
        ["no", "No"],
      ].map(([option, label]) => (
        <label className="choice" key={option}>
          <input type="radio" name="new-entrant" value={option} checked={value === option} onChange={() => onChange(option)} />
          <span>{label}</span>
        </label>
      ))}
    </fieldset>
  );
}
