import { authedRequest } from '../../api.js'
import { handleApiError } from '../../api-errors.js'
import { ExitCode } from '../../exit-codes.js'
import { output, outputError, type OutputOptions } from '../../output.js'
import { requireCredentials } from '../../session.js'
import { threadActionText } from '../thread/actions.js'
import { type Email, summary } from './email-summary.js'

// Your own priority for mail, which the mail app can sort the inbox by. Not the sender's priority.
export const PRIORITIES = ['urgent', 'high', 'medium', 'low'] as const
export type Priority = (typeof PRIORITIES)[number]

/** `none` clears; anything outside the list is a usage error. */
export function parsePriority(value: string): { ok: true; priority: Priority | null } | { ok: false; message: string } {
  const normalized = value.trim().toLowerCase()
  if (normalized === 'none') return { ok: true, priority: null }
  if ((PRIORITIES as readonly string[]).includes(normalized)) return { ok: true, priority: normalized as Priority }
  return { ok: false, message: `Unknown priority '${value}'. Use one of: ${[...PRIORITIES, 'none'].join(', ')}.` }
}

export function priorityPrefix(priority: Priority | null): string {
  return priority ? `Priority ${priority}:` : 'Priority cleared:'
}

function parseOrExit(value: string, options: OutputOptions): Priority | null {
  const parsed = parsePriority(value)
  if (!parsed.ok) outputError(parsed.message, { ...options, code: ExitCode.USAGE_ERROR, errorType: 'usage_error' })
  return (parsed as { ok: true; priority: Priority | null }).priority
}

export async function emailPriorityCommand(uuid: string, level: string, options: OutputOptions): Promise<void> {
  requireCredentials(options)
  const priority = parseOrExit(level, options)

  try {
    const email = await authedRequest<Email>(`public_api/v1/emails/${encodeURIComponent(uuid)}`, {
      method: 'POST',
      body: { priority },
    })

    output(email as unknown as Record<string, unknown>, {
      ...options,
      text: () => summary(email, priorityPrefix(priority)),
      quietValue: () => email.uuid,
    })
  } catch (error) {
    handleApiError(error, options, {
      action: 'Update email',
      scope: 'email',
      notFound: `Email '${uuid}' not found.`,
    })
  }
}

export async function threadPriorityCommand(uuid: string, level: string, options: OutputOptions): Promise<void> {
  requireCredentials(options)
  const priority = parseOrExit(level, options)

  try {
    const thread = await authedRequest<{ object: string; uuid: string; emails: { uuid: string }[] }>(
      `public_api/v1/threads/${encodeURIComponent(uuid)}/priority`,
      { method: 'POST', body: { priority } },
    )

    output(thread as unknown as Record<string, unknown>, {
      ...options,
      text: () => threadActionText(thread, priorityPrefix(priority)),
      quietValue: () => thread.uuid,
    })
  } catch (error) {
    handleApiError(error, options, {
      action: 'Update thread',
      scope: 'email',
      notFound: `Thread '${uuid}' not found.`,
    })
  }
}
