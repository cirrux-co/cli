import { expect, test } from 'bun:test'
import { formatEmailDetail } from './get.js'

const email = {
  object: 'email',
  uuid: 'email-uuid-1',
  mailbox_uuid: 'mb1',
  thread_uuid: 't1',
  from: [{ name: 'Ada', address: 'ada@example.com' }],
  to: [{ name: null, address: 'me@example.com' }],
  cc: null,
  subject: 'Hello',
  snippet: null,
  read_at: null,
  flagged_at: null,
  date: '2026-01-15T09:30:00Z',
  labels: ['inbox'],
  attachments: [],
}

test('formatEmailDetail shows how much space the email takes, when the server says', () => {
  expect(formatEmailDetail({ ...email, size_bytes: 614400 })).toContain('Size:        600.0 KB')
  expect(formatEmailDetail(email)).not.toContain('Size:')
})
