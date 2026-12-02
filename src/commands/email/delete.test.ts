import { test, expect } from 'bun:test'
import { emailDeletePath } from './delete.js'

test('emailDeletePath builds the public API path, URL-encoded', () => {
  expect(emailDeletePath('abc-123')).toBe('public_api/v1/emails/abc-123')
  expect(emailDeletePath('weird/uuid')).toBe('public_api/v1/emails/weird%2Fuuid')
})
