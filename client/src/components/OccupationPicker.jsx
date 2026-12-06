import { NONE } from "../hooks/useOccupationSuggest.js";

const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 });

function describe(suggestion) {
  if (!suggestion.eligible) return "Not eligible for new visas";
  if (suggestion.nationalPayScale) return "Follows a national pay scale";
  return suggestion.goingRate ? `Going rate ${gbp.format(suggestion.goingRate)}` : "No going rate listed";
}

export default function OccupationPicker({ suggestions, selected, onSelect, loading }) {
  return (
    <fieldset className="choice-group">
      <legend>Which official job code fits best?</legend>
      <p className="hint">The Home Office checks the role against these codes, not the job title in the ad.</p>

      {loading && <p className="hint">Finding job codes...</p>}
      {!loading && suggestions.length === 0 && (
        <p className="hint">We couldn’t match the job title to a code. Try a simpler title, like “software developer”.</p>
      )}

      {suggestions.map((suggestion) => (
        <label className="choice" key={suggestion.socCode}>
          <input
            type="radio"
            name="occupation"
            value={suggestion.socCode}
            checked={selected === suggestion.socCode}
            onChange={() => onSelect(suggestion.socCode)}
          />
          <span>
            <strong>{suggestion.title}</strong> ({suggestion.socCode})
            <span className="choice__note">{describe(suggestion)}</span>
          </span>
        </label>
      ))}

      {suggestions.length > 0 && (
        <label className="choice">
          <input type="radio" name="occupation" value={NONE} checked={selected === NONE} onChange={() => onSelect(NONE)} />
          <span>None of these / not sure</span>
        </label>
      )}
    </fieldset>
  );
}
