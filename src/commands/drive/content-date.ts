const YEAR_10000_MS = Date.UTC(10_000, 0, 1)

// A file's own modification date as the API takes it, or undefined when the disk has no usable one:
// 0 means unknown, and the server refuses a year outside four digits.
export function contentModifiedAt({ mtimeMs }: { mtimeMs: number }): string | undefined {
  if (!(mtimeMs > 0 && mtimeMs < YEAR_10000_MS)) return undefined
  return new Date(mtimeMs).toISOString()
}
