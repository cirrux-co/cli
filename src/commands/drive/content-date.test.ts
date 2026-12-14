import { expect, test } from 'bun:test'
import { contentModifiedAt } from './content-date.js'

test("contentModifiedAt is the file's date in UTC", () => {
  expect(contentModifiedAt({ mtimeMs: Date.UTC(2026, 0, 2, 3, 4, 5, 678) + 0.25 })).toBe('2026-01-02T03:04:05.678Z')
})

test('contentModifiedAt leaves out a date the server would refuse', () => {
  for (const mtimeMs of [0, -1, NaN, 1e18, Date.UTC(10_000, 0, 1)]) {
    expect(contentModifiedAt({ mtimeMs })).toBeUndefined()
  }
})
