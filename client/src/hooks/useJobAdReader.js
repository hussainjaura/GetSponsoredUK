import { useState } from "react";
import { readJobAd, getErrorMessage } from "../api/client.js";

// turns what the server found into plain strings the form fields can edit:
function toFields(result) {
  return {
    companyName: result.companyName || "",
    jobTitle: result.jobTitle || "",
    salary: result.salary?.raw || "",
    location: result.location || "",
  };
}

// keeps the pasted ad, the extracted fields and any user edits for the job ad page.
// startFields is a job that came in with the link, if there was one:
export default function useJobAdReader(startFields = null) {
  const [fields, setFields] = useState(startFields);
  const [salaryInfo, setSalaryInfo] = useState(null);
  const [salaryCompetitive, setSalaryCompetitive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function read(text) {
    setLoading(true);
    setError("");
    try {
      const result = await readJobAd(text);
      setFields(toFields(result));
      setSalaryInfo(result.salary);
      setSalaryCompetitive(result.salaryCompetitive);
    } catch (err) {
      setFields(null);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  function updateField(name, value) {
    setFields((current) => ({ ...current, [name]: value }));
    // once the salary is edited our reading of the old one no longer applies:
    if (name === "salary") setSalaryInfo(null);
  }

  return { fields, salaryInfo, salaryCompetitive, loading, error, read, updateField };
}
