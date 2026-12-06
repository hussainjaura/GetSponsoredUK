import { useEffect, useState } from "react";
import { suggestOccupations } from "../api/client.js";

// waits for the user to stop typing before asking the server again:
const DELAY_MS = 400;

// the value we use when the user says none of the job codes fit:
export const NONE = "none";

// looks up job codes for the job title and picks the best one until the user chooses:
export default function useOccupationSuggest(jobTitle) {
  const [suggestions, setSuggestions] = useState([]);
  const [selected, setSelected] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const title = jobTitle.trim();
    let cancelled = false;
    const timer = setTimeout(async () => {
      if (title.length < 2) {
        setSuggestions([]);
        setSelected("");
        return;
      }
      setLoading(true);
      try {
        const data = await suggestOccupations(title);
        if (cancelled) return;
        setSuggestions(data.suggestions);
        setSelected(data.suggestions[0]?.socCode || "");
      } catch {
        // the verdict still works without a code, it just says check further:
        if (!cancelled) setSuggestions([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, DELAY_MS);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [jobTitle]);

  return { suggestions, selected, setSelected, loading };
}
