import { useEffect } from "react";

const SITE_NAME = "GetSponsoredUK";

// sets the browser tab title so each page shows up properly in history and bookmarks:
export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME}, free UK visa sponsor checker`;
  }, [title]);
}
