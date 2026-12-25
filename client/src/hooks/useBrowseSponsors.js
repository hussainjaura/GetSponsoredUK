import { useEffect, useState } from "react";
import { browseSponsors, getErrorMessage } from "../api/client.js";

// loads a page of sponsors whenever the town, word or page in the link changes:
export default function useBrowseSponsors({ town, word, page }) {
  const key = town ? JSON.stringify([town, word, page]) : "";
  const [loaded, setLoaded] = useState({ key: "", data: null, error: "" });

  useEffect(() => {
    if (!key) return undefined;
    // ignores a slow answer if the user already moved on to another page:
    let stale = false;

    browseSponsors({ town, word, page })
      .then((data) => !stale && setLoaded({ key, data, error: "" }))
      .catch((err) => !stale && setLoaded({ key, data: null, error: getErrorMessage(err) }));

    return () => {
      stale = true;
    };
  }, [key, town, word, page]);

  const ready = loaded.key === key;
  return {
    data: ready ? loaded.data : null,
    error: ready ? loaded.error : "",
    loading: Boolean(key) && !ready,
  };
}
