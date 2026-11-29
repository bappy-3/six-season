/**
 * True when every word of the query appears in at least one of the fields.
 * A trailing "s" is ignored so that "bags" also finds "bag".
 */
export function matchesQuery(query: string, ...fields: string[]): boolean {
  const haystack = normalise(fields.join(" "));
  return normalise(query)
    .split(" ")
    .filter(Boolean)
    .every((word) => haystack.includes(word.length > 3 ? word.replace(/s$/, "") : word));
}

function normalise(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Higher is better: matches in the title outrank matches elsewhere. */
export function titleRank(query: string, title: string): number {
  if (!matchesQuery(query, title)) return 0;
  return normalise(title).startsWith(normalise(query)) ? 2 : 1;
}
