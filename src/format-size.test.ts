import { expect, test } from 'bun:test'
import { formatSize } from './format-size.js'

test('formatSize uses the units larger: and smaller: take', () => {
  expect(formatSize(12)).toBe('12 B')
  expect(formatSize(2048)).toBe('2.0 KB')
  expect(formatSize(15 * 1024 ** 2)).toBe('15.0 MB')
  expect(formatSize(5.5 * 1024 ** 3)).toBe('5.5 GB')
})
