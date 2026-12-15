// Book metadata from Google Books, with Open Library as the fallback and gap filler.

// Open Library asks clients to send a descriptive User-Agent.
const USER_AGENT = "fol-staff/1.0 (Friends of Literacy book intake)";
// Open Library often takes several seconds per request.
const TIMEOUT_MS = 15_000;

export interface BookInfo {
  isbn: string;
  title: string;
  subtitle: string | null;
  authors: string[];
  publisher: string | null;
  publishedDate: string | null;
  pageCount: number | null;
  description: string | null;
  coverUrl: string | null;
  sourceCategories: string[];
  /** Language codes as the source reports them: "en" from Google, "eng,spa" from Open Library. */
  languageCode: string | null;
  source: "google" | "openlibrary" | "google+openlibrary";
  raw: { google?: unknown; openlibrary?: unknown };
}

type Partial = Omit<BookInfo, "source" | "raw">;

async function getJson(url: string, retries = 1): Promise<any | null> {
  let res: Response;
  try {
    res = await fetch(url, {
      headers: { "user-agent": USER_AGENT, accept: "application/json" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (err) {
    if (retries > 0) return getJson(url, retries - 1);
    throw err;
  }
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`${new URL(url).host} returned ${res.status}`);
  return res.json();
}

/** Try a source; a network error or bad status counts as "not found" so the other source still runs. */
async function attempt<T>(name: string, fn: () => Promise<T | null>): Promise<T | null> {
  try {
    return await fn();
  } catch (err) {
    console.warn(`[lookup] ${name} failed:`, (err as Error).message);
    return null;
  }
}

export async function googleBooks(isbn: string, apiKey?: string): Promise<{ book: Partial; raw: unknown } | null> {
  const url = new URL("https://www.googleapis.com/books/v1/volumes");
  url.searchParams.set("q", `isbn:${isbn}`);
  if (apiKey) url.searchParams.set("key", apiKey);
  const data = await getJson(url.toString());
  const item = data?.items?.[0];
  const v = item?.volumeInfo;
  if (!v?.title) return null;
  const cover = v.imageLinks?.thumbnail ?? v.imageLinks?.smallThumbnail ?? null;
  return {
    raw: item,
    book: {
      isbn,
      title: v.title,
      subtitle: v.subtitle ?? null,
      authors: v.authors ?? [],
      publisher: v.publisher ?? null,
      publishedDate: v.publishedDate ?? null,
      pageCount: typeof v.pageCount === "number" && v.pageCount > 0 ? v.pageCount : null,
      description: v.description ?? null,
      coverUrl: cover ? cover.replace(/^http:/, "https:") : null,
      sourceCategories: v.categories ?? [],
      languageCode: v.language ?? null,
    },
  };
}

const olSubjects = (names: string[]) =>
  names
    // Drop machine tags such as "nyt:trade-fiction-paperback=2021-11-07".
    .filter((name) => !/[:=]/.test(name))
    .slice(0, 15);

const olDescription = (d: unknown): string | null =>
  typeof d === "string" ? d : ((d as { value?: string } | undefined)?.value ?? null);

/**
 * Open Library, from three records: the books API (title, authors, subjects, cover), the edition
 * (languages, pages) and its work (description, subjects). When the books API has nothing, the
 * edition alone or the search index can still know the ISBN.
 */
export async function openLibrary(isbn: string): Promise<{ book: Partial; raw: unknown } | null> {
  const [data, edition] = await Promise.all([
    attempt("openlibrary books", () =>
      getJson(`https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`),
    ),
    attempt("openlibrary edition", () => getJson(`https://openlibrary.org/isbn/${isbn}.json`)),
  ]);
  const d = data?.[`ISBN:${isbn}`];
  const workKey: string | undefined = edition?.works?.[0]?.key;
  const work = workKey ? await attempt("openlibrary work", () => getJson(`https://openlibrary.org${workKey}.json`)) : null;

  const title: string | undefined = d?.title ?? edition?.title ?? work?.title;
  if (!title) return openLibrarySearch(isbn);

  let authors: string[] = (d?.authors ?? []).map((a: { name: string }) => a.name);
  if (authors.length === 0) {
    const keys: string[] = (edition?.authors ?? work?.authors?.map((a: { author: unknown }) => a.author) ?? [])
      .map((a: { key?: string }) => a?.key)
      .filter(Boolean)
      .slice(0, 3);
    const found = await Promise.all(keys.map((k) => attempt("openlibrary author", () => getJson(`https://openlibrary.org${k}.json`))));
    authors = found.map((a) => a?.name).filter(Boolean);
  }
  const coverId: number | undefined = edition?.covers?.find((c: number) => c > 0);
  const subjects = olSubjects([
    ...(d?.subjects ?? []).map((s: { name: string }) => s.name),
    ...(work?.subjects ?? []),
  ]);

  return {
    raw: { books: d ?? null, edition: edition ?? null },
    book: {
      isbn,
      title,
      subtitle: d?.subtitle ?? edition?.subtitle ?? null,
      authors,
      publisher: d?.publishers?.[0]?.name ?? edition?.publishers?.[0] ?? null,
      publishedDate: d?.publish_date ?? edition?.publish_date ?? null,
      pageCount: d?.number_of_pages ?? edition?.number_of_pages ?? null,
      description: olDescription(work?.description) ?? olDescription(edition?.description),
      coverUrl: d?.cover?.large ?? d?.cover?.medium ?? (coverId ? `https://covers.openlibrary.org/b/id/${coverId}-L.jpg` : null),
      languageCode:
        (edition?.languages ?? []).map((l: { key: string }) => l.key.replace("/languages/", "")).join(",") || null,
      sourceCategories: [...new Set(subjects)],
    },
  };
}

/** Open Library's search index, the last resort: it sometimes knows an ISBN the record APIs don't. */
export async function openLibrarySearch(isbn: string): Promise<{ book: Partial; raw: unknown } | null> {
  const fields = "title,subtitle,author_name,publisher,first_publish_year,number_of_pages_median,subject,cover_i,language";
  const data = await attempt("openlibrary search", () =>
    getJson(`https://openlibrary.org/search.json?isbn=${isbn}&fields=${fields}&limit=1`),
  );
  const doc = data?.docs?.[0];
  if (!doc?.title) return null;
  return {
    raw: { search: doc },
    book: {
      isbn,
      title: doc.title,
      subtitle: doc.subtitle ?? null,
      authors: doc.author_name ?? [],
      publisher: doc.publisher?.[0] ?? null,
      publishedDate: doc.first_publish_year ? String(doc.first_publish_year) : null,
      pageCount: doc.number_of_pages_median ?? null,
      description: null,
      coverUrl: doc.cover_i ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg` : null,
      // Search lists every language of the work, not this edition's, so it is not used.
      languageCode: null,
      sourceCategories: olSubjects(doc.subject ?? []),
    },
  };
}

function hasGaps(b: Partial): boolean {
  return (
    !b.description || !b.coverUrl || b.sourceCategories.length === 0 || b.authors.length === 0 || !b.pageCount
  );
}

/** Google Books first. Open Library fills gaps, or answers alone when Google has nothing. */
export async function lookupBook(isbn: string, googleApiKey?: string): Promise<BookInfo | null> {
  const google = await attempt(
    googleApiKey ? "google books" : "google books (no GOOGLE_BOOKS_API_KEY; Google rate-limits keyless requests)",
    () => googleBooks(isbn, googleApiKey),
  );
  if (google && !hasGaps(google.book)) {
    return { ...google.book, source: "google", raw: { google: google.raw } };
  }

  const ol = await attempt("open library", () => openLibrary(isbn));
  if (!google && !ol) return null;
  if (!google) return { ...ol!.book, source: "openlibrary", raw: { openlibrary: ol!.raw } };
  if (!ol) return { ...google.book, source: "google", raw: { google: google.raw } };

  const g = google.book;
  const o = ol.book;
  return {
    ...g,
    authors: g.authors.length ? g.authors : o.authors,
    publisher: g.publisher ?? o.publisher,
    publishedDate: g.publishedDate ?? o.publishedDate,
    pageCount: g.pageCount ?? o.pageCount,
    description: g.description ?? o.description,
    coverUrl: g.coverUrl ?? o.coverUrl,
    // Open Library can list several languages for a bilingual edition; Google lists one.
    languageCode: o.languageCode?.includes(",") ? o.languageCode : (g.languageCode ?? o.languageCode),
    sourceCategories: [...new Set([...g.sourceCategories, ...o.sourceCategories])],
    source: "google+openlibrary",
    raw: { google: google.raw, openlibrary: ol.raw },
  };
}
