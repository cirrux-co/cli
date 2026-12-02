import { authedRequest, authedRequestVoid } from '../../api.js'
import { handleApiError } from '../../api-errors.js'
import { ExitCode } from '../../exit-codes.js'
import { output, outputError, type OutputOptions } from '../../output.js'
import { requireCredentials } from '../../session.js'
import { readTextInput } from '../../text-input.js'

export interface Signature {
  object: string
  uuid: string
  mailbox_uuid: string
  name: string
  mode: 'rich' | 'html'
  is_default: boolean
  position: number
  html: string
  created_at: string
  updated_at: string | null
}

interface MailboxSignaturesResponse {
  object: string
  url: string
  has_more: boolean
  data: Signature[]
}

export interface SignatureWriteOptions extends OutputOptions {
  name?: string
  /** A path, or `-` for stdin. */
  markdown?: string
  /** A path, or `-` for stdin. */
  html?: string
  default?: boolean
}

export function signaturesPath(mailboxUuid: string, signatureUuid?: string): string {
  const base = `public_api/v1/mailboxes/${encodeURIComponent(mailboxUuid)}/signatures`
  return signatureUuid ? `${base}/${encodeURIComponent(signatureUuid)}` : base
}

/** Pure: why the flags can't make a request, or null when they can. */
export function signatureFlagsError(options: SignatureWriteOptions, { creating }: { creating: boolean }): string | null {
  if (options.markdown !== undefined && options.html !== undefined) {
    return '--markdown and --html are mutually exclusive.'
  }
  if (options.name !== undefined && !options.name.trim()) return 'The signature name cannot be empty.'

  if (creating) {
    if (options.name === undefined) return 'A signature name is required: pass --name "<name>".'
    if (options.markdown === undefined && options.html === undefined) {
      return 'A signature needs its content: pass --markdown <path> or --html <path> (- reads stdin).'
    }
  } else if (
    options.name === undefined &&
    options.markdown === undefined &&
    options.html === undefined &&
    !options.default
  ) {
    return 'Nothing to change: pass --name, --markdown, --html or --default.'
  }

  return null
}

/** Pure: the request body, from the flags and the content read from --markdown or --html. */
export function signatureBody(
  options: SignatureWriteOptions,
  content: { markdown?: string; html?: string },
): Record<string, unknown> {
  const body: Record<string, unknown> = {}
  if (options.name !== undefined) body.name = options.name.trim()
  if (content.markdown !== undefined) body.markdown = content.markdown
  if (content.html !== undefined) body.html = content.html
  if (options.default) body.is_default = true
  return body
}

/** Pure: the one-line confirmation of a write. */
export function signatureSummary(verb: string, signature: Signature): string {
  return `${verb} signature ${signature.name} (${signature.uuid})${signature.is_default ? ', the default' : ''}`
}

/** Pure: one tab-separated line per signature, the default marked. */
export function signatureLines(signatures: Signature[]): string {
  if (signatures.length === 0) return 'No signatures found.'

  return signatures.map((s) => `${s.uuid}\t${s.is_default ? 'default' : '-'}\t${s.mode}\t${s.name}`).join('\n')
}

export async function mailboxSignaturesListCommand(mailboxUuid: string, options: OutputOptions): Promise<void> {
  requireCredentials(options)

  try {
    const response = await authedRequest<MailboxSignaturesResponse>(signaturesPath(mailboxUuid))

    output(
      { object: response.object, data: response.data },
      {
        ...options,
        text: () => signatureLines(response.data),
        quietValue: () => response.data.map((s) => s.uuid).join('\n'),
      },
    )
  } catch (error) {
    handleApiError(error, options, {
      action: 'List signatures',
      notFound: `Mailbox '${mailboxUuid}' not found.`,
      scope: 'email',
    })
  }
}

function requireValidFlags(options: SignatureWriteOptions, creating: boolean): void {
  const problem = signatureFlagsError(options, { creating })
  if (!problem) return

  outputError(problem, {
    ...options,
    code: ExitCode.USAGE_ERROR,
    hint: creating
      ? "Try 'cirrux mailbox signatures create <mailbox-uuid> --name Work --markdown signature.md'."
      : "Try 'cirrux mailbox signatures update <mailbox-uuid> <signature-uuid> --markdown signature.md'.",
    errorType: 'usage_error',
  })
}

async function readContent(options: SignatureWriteOptions): Promise<{ markdown?: string; html?: string }> {
  if (options.markdown !== undefined) {
    return { markdown: await readTextInput(options.markdown, options, { flag: '--markdown', format: 'markdown' }) }
  }
  if (options.html !== undefined) {
    return { html: await readTextInput(options.html, options, { flag: '--html', format: 'HTML' }) }
  }
  return {}
}

export async function mailboxSignaturesCreateCommand(
  mailboxUuid: string,
  options: SignatureWriteOptions,
): Promise<void> {
  requireValidFlags(options, true)
  requireCredentials(options)
  const body = signatureBody(options, await readContent(options))

  try {
    const signature = await authedRequest<Signature>(signaturesPath(mailboxUuid), { method: 'POST', body })

    output(signature as unknown as Record<string, unknown>, {
      ...options,
      text: () => signatureSummary('Created', signature),
      quietValue: () => signature.uuid,
    })
  } catch (error) {
    handleApiError(error, options, {
      action: 'Create signature',
      notFound: `Mailbox '${mailboxUuid}' not found.`,
      scope: 'email',
    })
  }
}

export async function mailboxSignaturesUpdateCommand(
  mailboxUuid: string,
  signatureUuid: string,
  options: SignatureWriteOptions,
): Promise<void> {
  requireValidFlags(options, false)
  requireCredentials(options)
  const body = signatureBody(options, await readContent(options))

  try {
    const signature = await authedRequest<Signature>(signaturesPath(mailboxUuid, signatureUuid), {
      method: 'POST',
      body,
    })

    output(signature as unknown as Record<string, unknown>, {
      ...options,
      text: () => signatureSummary('Updated', signature),
      quietValue: () => signature.uuid,
    })
  } catch (error) {
    handleApiError(error, options, {
      action: 'Update signature',
      notFound: `Signature '${signatureUuid}' not found in mailbox '${mailboxUuid}'.`,
      scope: 'email',
    })
  }
}

export async function mailboxSignaturesDeleteCommand(
  mailboxUuid: string,
  signatureUuid: string,
  options: OutputOptions,
): Promise<void> {
  requireCredentials(options)

  try {
    await authedRequestVoid(signaturesPath(mailboxUuid, signatureUuid), { method: 'DELETE' })

    output({ uuid: signatureUuid, deleted: true }, {
      ...options,
      text: () => `Deleted signature ${signatureUuid}`,
      quietValue: () => signatureUuid,
    })
  } catch (error) {
    handleApiError(error, options, {
      action: 'Delete signature',
      notFound: `Signature '${signatureUuid}' not found in mailbox '${mailboxUuid}'.`,
      scope: 'email',
    })
  }
}
