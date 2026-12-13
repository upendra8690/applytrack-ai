// True when every word the user typed appears in the text, in any order, ignoring case.
// So "new app" finds "New application". An empty query matches everything.
export function matchesQuery(text, query) {
  const haystack = text.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}
