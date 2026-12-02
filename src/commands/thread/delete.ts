import { authedRequestVoid } from '../../api.js'
import { handleApiError } from '../../api-errors.js'
import { confirmDeleteOrExit } from '../../confirm.js'
import { output, type OutputOptions } from '../../output.js'
import { requireCredentials } from '../../session.js'

export function threadDeletePath(uuid: string): string {
  return `public_api/v1/threads/${encodeURIComponent(uuid)}`
}

export async function threadDeleteCommand(uuid: string, options: OutputOptions & { yes?: boolean }): Promise<void> {
  requireCredentials(options)
  if (!options.yes) {
    await confirmDeleteOrExit(`Permanently delete thread ${uuid}? This can't be undone.`, options)
  }

  try {
    await authedRequestVoid(threadDeletePath(uuid), { method: 'DELETE' })
    output({ uuid, deleted: true }, {
      ...options,
      text: () => `Permanently deleted thread ${uuid}`,
      quietValue: () => uuid,
    })
  } catch (error) {
    handleApiError(error, options, {
      action: 'Delete thread',
      scope: 'email',
      notFound: `Thread '${uuid}' not found.`,
    })
  }
}
