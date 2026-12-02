import { expect, test } from 'bun:test'
import { type Email, summary } from './email-summary.js'

test('summary names the email, its subject and sender', () => {
  const email = {
    object: 'email',
    uuid: 'e-1',
    from: [{ name: 'Alice', address: 'alice@example.com' }],
    subject: 'Order 1001',
  } as unknown as Email
  expect(summary(email, 'Archived:')).toContain('Archived: e-1\n  Order 1001\n  From: ')
})

test('summary names only the email when the API withholds it (no email.read)', () => {
  const withheld = { object: 'email', uuid: 'e-1' } as unknown as Email
  expect(summary(withheld, 'Archived:')).toBe('Archived: e-1')
})
