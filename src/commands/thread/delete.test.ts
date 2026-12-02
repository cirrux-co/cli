import { test, expect } from 'bun:test'
import { threadDeletePath } from './delete.js'

test('threadDeletePath builds the public API path, URL-encoded', () => {
  expect(threadDeletePath('abc-123')).toBe('public_api/v1/threads/abc-123')
  expect(threadDeletePath('weird/uuid')).toBe('public_api/v1/threads/weird%2Fuuid')
})
