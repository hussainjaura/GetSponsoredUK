import { createContext } from "react";

// holds the data dates from /api/meta so every page can show them:
const MetaContext = createContext(null);

export default MetaContext;
