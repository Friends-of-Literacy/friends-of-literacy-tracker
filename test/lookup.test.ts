import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { lookupBook } from "../src/books/lookup.ts";

const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; });

const ISBN = "9780399226908";
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

/** Fake web: each URL prefix answers with a body, or a bare status. Anything else is a 404. */
function web(routes: Record<string, unknown | number>) {
  const seen: string[] = [];
  globalThis.fetch = (async (input: string) => {
    const url = String(input);
    seen.push(url);
    const hit = Object.keys(routes).find((prefix) => url.startsWith(prefix));
    if (!hit) return new Response("", { status: 404 });
    const r = routes[hit];
    return typeof r === "number" ? new Response("", { status: r }) : json(r);
  }) as unknown as typeof fetch;
  return seen;
}

const GOOGLE = "https://www.googleapis.com/books/v1/volumes";
const OL_BOOKS = "https://openlibrary.org/api/books";
const OL_EDITION = `https://openlibrary.org/isbn/${ISBN}.json`;
const OL_SEARCH = "https://openlibrary.org/search.json";

test("Google rate-limiting (429, no key) still returns the Open Library book", async () => {
  web({
    [GOOGLE]: 429,
    [OL_BOOKS]: { [`ISBN:${ISBN}`]: { title: "The Very Hungry Caterpillar", authors: [{ name: "Eric Carle" }], subjects: [{ name: "Caterpillars" }] } },
  });
  const book = await lookupBook(ISBN);
  assert.equal(book?.title, "The Very Hungry Caterpillar");
  assert.deepEqual(book?.authors, ["Eric Carle"]);
  assert.equal(book?.source, "openlibrary");
});

test("an edition the books API doesn't know is still found, with its work's description and subjects", async () => {
  web({
    [GOOGLE]: 429,
    [OL_BOOKS]: {},
    [OL_EDITION]: {
      title: "The Very Hungry Caterpillar", works: [{ key: "/works/OL1W" }], authors: [{ key: "/authors/OL2A" }],
      number_of_pages: 26, covers: [-1, 123], languages: [{ key: "/languages/eng" }],
    },
    "https://openlibrary.org/works/OL1W.json": { description: { value: "A caterpillar eats." }, subjects: ["Picture books", "nyt:x=1"] },
    "https://openlibrary.org/authors/OL2A.json": { name: "Eric Carle" },
  });
  const book = await lookupBook(ISBN);
  assert.equal(book?.title, "The Very Hungry Caterpillar");
  assert.deepEqual(book?.authors, ["Eric Carle"]);
  assert.equal(book?.description, "A caterpillar eats.");
  assert.deepEqual(book?.sourceCategories, ["Picture books"]);
  assert.equal(book?.pageCount, 26);
  assert.equal(book?.languageCode, "eng");
  assert.equal(book?.coverUrl, "https://covers.openlibrary.org/b/id/123-L.jpg");
});

test("the search index answers when no Open Library record has the ISBN", async () => {
  web({
    [GOOGLE]: { totalItems: 0 },
    [OL_BOOKS]: {},
    [OL_SEARCH]: { docs: [{ title: "Lost Little Book", author_name: ["A. Writer"], subject: ["Juvenile fiction"], cover_i: 9, language: ["eng", "spa"] }] },
  });
  const book = await lookupBook(ISBN);
  assert.equal(book?.title, "Lost Little Book");
  assert.deepEqual(book?.sourceCategories, ["Juvenile fiction"]);
  // The search lists the work's languages, not this edition's, so it must not mark the book bilingual.
  assert.equal(book?.languageCode, null);
});

test("nothing anywhere is null, so staff are asked to add the book by hand", async () => {
  web({ [GOOGLE]: 429, [OL_BOOKS]: {}, [OL_SEARCH]: { docs: [] } });
  assert.equal(await lookupBook(ISBN), null);
});

test("Google's gaps are filled from Open Library", async () => {
  web({
    [GOOGLE]: { items: [{ volumeInfo: { title: "The Very Hungry Caterpillar", authors: ["Eric Carle"], categories: ["Juvenile Fiction"] } }] },
    [OL_BOOKS]: { [`ISBN:${ISBN}`]: { title: "The Very Hungry Caterpillar", number_of_pages: 26 } },
    [OL_EDITION]: { works: [{ key: "/works/OL1W" }] },
    "https://openlibrary.org/works/OL1W.json": { description: "A caterpillar eats." },
  });
  const book = await lookupBook(ISBN, "key");
  assert.equal(book?.source, "google+openlibrary");
  assert.equal(book?.description, "A caterpillar eats.");
  assert.equal(book?.pageCount, 26);
  assert.deepEqual(book?.sourceCategories, ["Juvenile Fiction"]);
});
