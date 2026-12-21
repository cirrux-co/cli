import { authedRequest } from '../../api.js'
import { handleApiError } from '../../api-errors.js'
import { output, type OutputOptions } from '../../output.js'
import { requireCredentials } from '../../session.js'
import { formatSize } from '../../format-size.js'
import { formatAddresses } from '../thread/list.js'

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
  mailbox_uuid: string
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
  size_bytes?: number
}

export function formatEmailDetail(email: Email): string {
  const cc = email.cc?.length ? formatAddresses(email.cc) : ''
  const attachments = email.attachments?.length
    ? email.attachments.map((a) => `${a.filename ?? '(no filename)'} (${a.content_type}, ${a.file_size_bytes} bytes)`).join(', ')
    : 'None'

  return [
    `UUID:        ${email.uuid}`,
    `Mailbox:     ${email.mailbox_uuid}`,
    `Thread:      ${email.thread_uuid}`,
    `Subject:     ${email.subject}`,
    `From:        ${formatAddresses(email.from)}`,
    `To:          ${formatAddresses(email.to, '')}`,
    ...(cc ? [`CC:          ${cc}`] : []),
    `Date:        ${email.date}`,
    `Read:        ${email.read_at ? 'Yes' : 'No'}`,
    `Flagged:     ${email.flagged_at ? 'Yes' : 'No'}`,
    ...(email.priority ? [`Priority:    ${email.priority}`] : []),
    `Labels:      ${email.labels.join(', ') || 'None'}`,
    ...(email.size_bytes === undefined ? [] : [`Size:        ${formatSize(email.size_bytes)}`]),
    `Attachments: ${attachments}`,
    ...(email.snippet ? [`Snippet:     ${email.snippet}`] : []),
  ].join('\n')
}

export async function emailGetCommand(uuid: string, options: OutputOptions): Promise<void> {
  requireCredentials(options)

  try {
    const email = await authedRequest<Email>(`public_api/v1/emails/${encodeURIComponent(uuid)}`)

    output(email as unknown as Record<string, unknown>, {
      ...options,
      text: () => formatEmailDetail(email),
      quietValue: () => email.uuid,
    })
  } catch (error) {
    handleApiError(error, options, {
      action: 'Fetch email',
      scope: 'email',
      notFound: `Email '${uuid}' not found.`,
    })
  }
}
