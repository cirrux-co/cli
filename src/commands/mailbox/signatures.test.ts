import { test, expect } from 'bun:test'
import {
  type Signature,
  signatureBody,
  signatureFlagsError,
  signatureLines,
  signatureSummary,
  signaturesPath,
} from './signatures.js'

test('signaturesPath builds the mailbox-scoped signatures path', () => {
  expect(signaturesPath('mbx-1')).toBe('public_api/v1/mailboxes/mbx-1/signatures')
})

test('signaturesPath escapes the mailbox uuid', () => {
  expect(signaturesPath('a/b')).toBe('public_api/v1/mailboxes/a%2Fb/signatures')
})

test('signaturesPath builds the path of one signature', () => {
  expect(signaturesPath('mbx-1', 'sig 2')).toBe('public_api/v1/mailboxes/mbx-1/signatures/sig%202')
})

function signature(overrides: Partial<Signature>): Signature {
  return {
    object: 'signature',
    uuid: 'sig-1',
    mailbox_uuid: 'mbx-1',
    name: 'Work',
    mode: 'rich',
    is_default: false,
    position: 0,
    html: '<p>Kind regards</p>',
    created_at: '2026-11-10T09:00:00Z',
    updated_at: null,
    ...overrides,
  }
}

test('signatureLines marks the default, which a draft gets unless told otherwise', () => {
  const lines = signatureLines([
    signature({ uuid: 'sig-1', name: 'Work', is_default: true }),
    signature({ uuid: 'sig-2', name: 'Personal', mode: 'html' }),
  ])

  expect(lines).toBe('sig-1\tdefault\trich\tWork\nsig-2\t-\thtml\tPersonal')
})

test('signatureLines says so when there are none', () => {
  expect(signatureLines([])).toBe('No signatures found.')
})

test('signatureFlagsError: create needs a name and exactly one of --markdown and --html', () => {
  const creating = { creating: true }
  expect(signatureFlagsError({ name: 'Work', markdown: 'sig.md' }, creating)).toBeNull()
  expect(signatureFlagsError({ name: 'Work', html: '-' }, creating)).toBeNull()
  expect(signatureFlagsError({ markdown: 'sig.md' }, creating)).toContain('name is required')
  expect(signatureFlagsError({ name: '  ', markdown: 'sig.md' }, creating)).toContain('cannot be empty')
  expect(signatureFlagsError({ name: 'Work' }, creating)).toContain('needs its content')
  expect(signatureFlagsError({ name: 'Work', markdown: 'a.md', html: 'a.html' }, creating)).toContain(
    'mutually exclusive',
  )
})

test('signatureFlagsError: update needs something to change', () => {
  const updating = { creating: false }
  expect(signatureFlagsError({}, updating)).toContain('Nothing to change')
  expect(signatureFlagsError({ default: true }, updating)).toBeNull()
  expect(signatureFlagsError({ name: 'Short' }, updating)).toBeNull()
  expect(signatureFlagsError({ html: 'sig.html' }, updating)).toBeNull()
})

test('signatureBody sends only what was given, and the default only as true', () => {
  expect(signatureBody({ name: ' Work ', markdown: 'sig.md' }, { markdown: '**Rick**' })).toEqual({
    name: 'Work',
    markdown: '**Rick**',
  })
  expect(signatureBody({ html: '-', default: true }, { html: '<b>Rick</b>' })).toEqual({
    html: '<b>Rick</b>',
    is_default: true,
  })
  expect(signatureBody({ default: false }, {})).toEqual({})
})

test('signatureSummary says when the signature is the default', () => {
  expect(signatureSummary('Created', signature({ name: 'Work', is_default: true }))).toBe(
    'Created signature Work (sig-1), the default',
  )
  expect(signatureSummary('Updated', signature({ name: 'Short' }))).toBe('Updated signature Short (sig-1)')
})
