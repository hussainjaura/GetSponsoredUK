import { browseLink, readBrowseLink } from "../src/utils/browseLink.js";

test("builds a short link and only adds what's needed", () => {
  expect(browseLink({ town: "Leeds" })).toBe("/browse?town=Leeds");
  expect(browseLink({ town: "Milton Keynes", word: "R&D", page: 3 })).toBe("/browse?town=Milton+Keynes&word=R%26D&page=3");
});

test("reads back the same town, word and page", () => {
  const choice = { town: "Milton Keynes", word: "R&D", page: 3 };
  const params = new URL(browseLink(choice), "https://example.com").searchParams;

  expect(readBrowseLink(params)).toEqual(choice);
});

test("starts empty when the link has no town", () => {
  expect(readBrowseLink(new URLSearchParams(""))).toEqual({ town: "", word: "", page: 1 });
});

test("falls back to page 1 when the page is nonsense", () => {
  for (const page of ["0", "-2", "two", "1.5", "99999"]) {
    expect(readBrowseLink(new URLSearchParams({ town: "Leeds", page })).page).toBe(1);
  }
});
