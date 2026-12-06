import { useState } from "react";
import { checkVerdict, getErrorMessage } from "../api/client.js";

// keeps the verdict result, loading and error state for the job ad page:
export default function useVerdict() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function check(details) {
    setLoading(true);
    setError("");
    try {
      setResult(await checkVerdict(details));
    } catch (err) {
      setResult(null);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  // an old verdict is misleading once the fields change:
  function clear() {
    setResult(null);
  }

  return { result, loading, error, check, clear };
}
