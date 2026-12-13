// Joins class names and skips anything falsy, so conditional classes stay easy to read.
export function cx(...classes) {
  return classes.filter(Boolean).join(' ');
}
