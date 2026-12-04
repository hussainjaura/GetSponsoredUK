const ENTITIES = { "&amp;": "&", "&nbsp;": " ", "&lt;": "<", "&gt;": ">", "&#39;": "'", "&quot;": '"' };

// strips the tags out of a bit of html and tidies the spaces:
export function htmlToText(html) {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&[#\w]+;/g, (entity) => ENTITIES[entity] ?? entity)
    .replace(/\s+/g, " ")
    .trim();
}

// returns every table row as an array of the raw html in its cells:
export function parseTableRows(html) {
  const rows = html.match(/<tr[\s>].*?<\/tr>/gs) || [];
  return rows.map((row) => [...row.matchAll(/<t[dh][^>]*>(.*?)<\/t[dh]>/gs)].map((cell) => cell[1]));
}
