import { authedRequestVoid } from '../../../api.js'
import { confirmDeleteOrExit } from '../../../confirm.js'
import { ExitCode } from '../../../exit-codes.js'
import { output, outputError, type OutputOptions } from '../../../output.js'
import { handleCalendarError, requireCredentials } from '../calendar-shared.js'
import { sendUpdatesQuery } from './write-shared.js'

/**
 * A bare uuid deletes the whole event (for a series, every occurrence); an
 * occurrence id cancels just that one. Deleting an event you organize emails the
 * guests a cancellation, and one you were invited to tells the organizer you
 * declined (unless `--send-updates none`), which is why this confirms first.
 */
export async function calendarEventsDeleteCommand(
  calendarUuid: string,
  eventId: string,
  options: OutputOptions & { yes?: boolean; sendUpdates?: string },
): Promise<void> {
  requireCredentials(options)

  const sendUpdates = sendUpdatesQuery(options.sendUpdates)
  if (!sendUpdates.ok) {
    outputError(sendUpdates.message, { ...options, code: ExitCode.USAGE_ERROR, errorType: 'usage_error' })
  }

  if (!options.yes) {
    const isOccurrence = eventId.includes('_')
    const what = isOccurrence
      ? `occurrence ${eventId}`
      : `event ${eventId} (every occurrence, if it repeats)`

    const mail = sendUpdates.query
      ? 'Nobody will be emailed.'
      : 'Guests will be emailed a cancellation, or the organizer told you declined if you are a guest.'
    await confirmDeleteOrExit(`Delete ${what}? ${mail}`, options)
  }

  try {
    await authedRequestVoid(
      `public_api/v1/calendars/${encodeURIComponent(calendarUuid)}/events/${encodeURIComponent(eventId)}${sendUpdates.query}`,
      { method: 'DELETE' },
    )

    output(
      { id: eventId, deleted: true },
      { ...options, text: () => `Deleted ${eventId}`, quietValue: () => eventId },
    )
  } catch (error) {
    handleCalendarError(error, options, {
      action: 'Delete event',
      notFound: `Event '${eventId}' not found on calendar '${calendarUuid}'.`,
    })
  }
}
