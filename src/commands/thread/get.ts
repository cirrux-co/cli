import { authedRequest } from '../../api.js'
import { handleApiError } from '../../api-errors.js'
import { output, type OutputOptions } from '../../output.js'
import { requireCredentials } from '../../session.js'
import { formatDate, formatSender } from './list.js'

interface EmailAttachment {
  object: string
  uuid: string
  filename: string | null
  content_type: string
  file_size_bytes: number
}

interface Email {
  object: string
  uuid: string
  thread_uuid: string
  from: { name: string | null; address: string }[]
  to: { name: string | null; address: string }[]
  cc: { name: string | null; address: string }[] | null
  subject: string
  snippet: string | null
  read_at: string | null
  flagged_at: string | null
  priority?: string | null
  date: string
  labels: string[]
  attachments: EmailAttachment[]
}

interface Thread {
  object: string
  uuid: string
  /** Opens the thread in the mail app. */
  url?: string
  mailbox_uuid: string
  last_email_received_at: string | null
  last_email_sent_at: string | null
  emails: Email[]
}

export function formatEmailLine(email: Email): string {
  const from = formatSender(email.from)
  const flags: string[] = []
  if (!email.read_at) flags.push('unread')
  if (email.flagged_at) flags.push('flagged')
  if (email.priority) flags.push(`${email.priority} priority`)
  if (email.attachments.length > 0) flags.push(`${email.attachments.length} attachment${email.attachments.length === 1 ? '' : 's'}`)
  const flagStr = flags.length > 0 ? ` [${flags.join(', ')}]` : ''
  const labels = email.labels.length > 0 ? `\n    Labels: ${email.labels.join(', ')}` : ''

  return [
    `  ${email.uuid}${flagStr}`,
    `    ${formatDate(email.date)}  ${from}`,
    `    ${email.subject || '(no subject)'}${labels}`,
  ].join('\n')
}

export function formatThreadDetail(thread: Thread): string {
  const title = `Thread: ${thread.uuid}  (${thread.emails.length} email${thread.emails.length === 1 ? '' : 's'})`
  const header = thread.url ? `${title}\n  ${thread.url}` : title
  const body = thread.emails.map(formatEmailLine).join('\n\n')
  return body.length > 0 ? `${header}\n\n${body}` : `${header}\n\n  (no emails)`
}

export async function threadGetCommand(uuid: string, options: OutputOptions): Promise<void> {
  requireCredentials(options)

  try {
    const thread = await authedRequest<Thread>(`public_api/v1/threads/${encodeURIComponent(uuid)}`)

    output(thread as unknown as Record<string, unknown>, {
      ...options,
      text: () => formatThreadDetail(thread),
      quietValue: () => thread.emails.map((e) => e.uuid).join('\n'),
    })
  } catch (error) {
    handleApiError(error, options, {
      action: 'Fetch thread',
      scope: 'email',
      notFound: `Thread '${uuid}' not found.`,
    })
  }
}
