import { useState } from "react";
import OccupationPicker from "./OccupationPicker.jsx";
import NewEntrantQuestion from "./NewEntrantQuestion.jsx";
import useOccupationSuggest, { NONE } from "../hooks/useOccupationSuggest.js";

// the last step on the job ad page: confirm the job code, answer one question, then check:
export default function VerdictForm({ fields, onCheck, loading }) {
  const occupations = useOccupationSuggest(fields.jobTitle);
  const [newEntrant, setNewEntrant] = useState("");
  const pickedNone = occupations.selected === NONE;

  function handleSubmit(event) {
    event.preventDefault();
    onCheck({
      companyName: fields.companyName.trim(),
      // a blank title stops the server guessing a code the user said doesn't fit:
      jobTitle: pickedNone ? "" : fields.jobTitle.trim(),
      salary: fields.salary.trim(),
      socCode: pickedNone ? null : occupations.selected || null,
      isNewEntrant: newEntrant === "yes",
    });
  }

  return (
    <form className="verdict-form" onSubmit={handleSubmit}>
      <OccupationPicker
        suggestions={occupations.suggestions}
        selected={occupations.selected}
        onSelect={occupations.setSelected}
        loading={occupations.loading}
      />
      <NewEntrantQuestion value={newEntrant} onChange={setNewEntrant} />
      <button type="submit" disabled={loading || fields.companyName.trim().length < 2}>
        {loading ? "Checking..." : "Check if this job could sponsor me"}
      </button>
    </form>
  );
}
