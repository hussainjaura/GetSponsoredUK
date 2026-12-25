const MAX_LENGTH = 100;

function clean(value) {
  return (value || "").replace(/\s+/g, " ").trim().slice(0, MAX_LENGTH);
}

// reads the town, name filter and page out of a link like /browse?town=Leeds&word=software&page=2:
export function readBrowseLink(params) {
  const page = params.get("page") || "";
  return {
    town: clean(params.get("town")),
    word: clean(params.get("word")),
    page: /^[1-9]\d{0,3}$/.test(page) ? Number(page) : 1,
  };
}

// builds that link again, leaving out anything empty so it stays short to share:
export function browseLink({ town, word = "", page = 1 }) {
  const params = new URLSearchParams({ town });
  if (word) params.set("word", word);
  if (page > 1) params.set("page", page);
  return `/browse?${params}`;
}
