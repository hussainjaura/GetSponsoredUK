import { useContext } from "react";
import MetaContext from "../context/MetaContext.js";

// null until the dates have loaded:
export default function useMeta() {
  return useContext(MetaContext);
}
