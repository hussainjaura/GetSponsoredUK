// the live api, has to match host_permissions in manifest.json:
export const API_URL = "https://lz211bgzt4.execute-api.eu-north-1.amazonaws.com";

// the website, used for the "check on getsponsoreduk" link on the badge:
export const SITE_URL = "https://main.d38472lvwvu7iu.amplifyapp.com";

// how long a company lookup is reused before we ask the api again:
export const CACHE_MS = 12 * 60 * 60 * 1000;
