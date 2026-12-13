// Escapes characters that have a special meaning in regular expressions.
// Without this, a user could type ".*" and match every record in the database.
export function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
