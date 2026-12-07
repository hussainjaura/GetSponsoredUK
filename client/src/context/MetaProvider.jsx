import { useEffect, useState } from "react";
import MetaContext from "./MetaContext.js";
import { getMeta } from "../api/client.js";

// fetches the data dates once when the app loads:
export default function MetaProvider({ children }) {
  const [meta, setMeta] = useState(null);

  useEffect(() => {
    let cancelled = false;
    getMeta()
      .then((data) => {
        if (!cancelled) setMeta(data);
      })
      // the dates are nice to have, the app still works without them:
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return <MetaContext.Provider value={meta}>{children}</MetaContext.Provider>;
}
