import { authedRequestVoid } from '../../api.js'
import { handleApiError } from '../../api-errors.js'
import { confirmDeleteOrExit } from '../../confirm.js'
import { output, type OutputOptions } from '../../output.js'
import { requireCredentials } from '../../session.js'

export function emailDeletePath(uuid: string): string {
  return `public_api/v1/emails/${encodeURIComponent(uuid)}`
}

export async function emailDeleteCommand(uuid: string, options: OutputOptions & { yes?: boolean }): Promise<void> {
  requireCredentials(options)
  if (!options.yes) {
    await confirmDeleteOrExit(`Permanently delete email ${uuid}? This can't be undone.`, options)
  }

  try {
    await authedRequestVoid(emailDeletePath(uuid), { method: 'DELETE' })
    output({ uuid, deleted: true }, {
      ...options,
      text: () => `Permanently deleted email ${uuid}`,
      quietValue: () => uuid,
    })
  } catch (error) {
    handleApiError(error, options, {
      action: 'Delete email',
      scope: 'email',
      notFound: `Email '${uuid}' not found.`,
    })
  }
}
