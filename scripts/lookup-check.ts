// Look up ISBNs against the live book services and report what came back, so you can check
// coverage (for example after setting GOOGLE_BOOKS_API_KEY). Nothing is saved.
//   npm run lookup:check -- 9780399226908 9780064400558
//   npm run lookup:check -- --file isbns.txt      (one ISBN per line)
import { readFileSync } from "node:fs";
import { normalizeIsbn } from "../src/books/isbn.ts";
import { lookupBook } from "../src/books/lookup.ts";

const args = process.argv.slice(2);
const fileAt = args.indexOf("--file");
const inputs = fileAt >= 0 ? readFileSync(args[fileAt + 1], "utf8").split(/\s+/) : args;
const isbns = inputs.map((s) => s.trim()).filter(Boolean);
if (isbns.length === 0) {
  console.error("Give ISBNs, or --file with one ISBN per line.");
  process.exit(1);
}

const key = process.env.GOOGLE_BOOKS_API_KEY;
console.log(`Google Books key: ${key ? "set" : "not set (Google will mostly refuse)"}`);
const totals = { found: 0, description: 0, subjects: 0, pages: 0, cover: 0, language: 0, google: 0 };
for (const raw of isbns) {
  const isbn = normalizeIsbn(raw);
  if (!isbn) { console.log(`${raw}\tnot a valid ISBN`); continue; }
  const b = await lookupBook(isbn, key);
  if (!b) { console.log(`${isbn}\tNOT FOUND`); continue; }
  totals.found++;
  if (b.description) totals.description++;
  if (b.sourceCategories.length) totals.subjects++;
  if (b.pageCount) totals.pages++;
  if (b.coverUrl) totals.cover++;
  if (b.languageCode) totals.language++;
  if (b.source.startsWith("google")) totals.google++;
  console.log(`${isbn}\t${b.source}\t${b.title}`);
}
const n = isbns.length;
console.log(`\nFound ${totals.found}/${n}. Of those found: description ${totals.description}, subjects ${totals.subjects}, ` +
  `pages ${totals.pages}, cover ${totals.cover}, language ${totals.language}, used Google ${totals.google}.`);
