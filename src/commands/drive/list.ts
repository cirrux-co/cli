import { authedRequest } from '../../api.js'
import { deferred, output, type OutputOptions } from '../../output.js'
import { type DriveFile, type DriveFolder, handleDriveError, requireCredentials } from './drive-shared.js'

export interface DriveListOptions extends OutputOptions {
  limit?: string
  cursor?: string
}

interface DriveListResponse {
  object: string
  folder_uuid: string | null
  has_more?: boolean
  next_cursor?: string
  folders: DriveFolder[]
  files: DriveFile[]
}

/**
 * Render a drive listing into the CLI's human text (folders first, with a
 * trailing slash; then files with their size) and the newline-joined UUIDs used
 * by --quiet. Pure so it can be unit-tested.
 */
export function formatDriveList(response: DriveListResponse): { text: string; quietValue: string } {
  const folderLines = response.folders.map((f) => `${f.uuid}\t${f.name}/`)
  const fileLines = response.files.map((f) => `${f.uuid}\t${f.name}\t${f.file_size_bytes}`)
  const lines = [...folderLines, ...fileLines]
  if (response.has_more && response.next_cursor) {
    lines.push(`\n--- More results available (cursor: ${response.next_cursor}) ---`)
  }
  const quietValue = [...response.folders, ...response.files].map((i) => i.uuid).join('\n')

  return {
    text: lines.length > 0 ? lines.join('\n') : 'No folders or files here.',
    quietValue,
  }
}

export async function driveListCommand(folderUuid: string | undefined, options: DriveListOptions): Promise<void> {
  requireCredentials(options)

  try {
    const params = new URLSearchParams()
    if (folderUuid) params.set('folder_uuid', folderUuid)
    if (options.limit) params.set('limit', options.limit)
    if (options.cursor) params.set('cursor', options.cursor)
    const query = params.size > 0 ? `?${params}` : ''
    const response = await authedRequest<DriveListResponse>(`public_api/v1/drive/files${query}`)

    output(response as unknown as Record<string, unknown>, {
      ...options,
      ...deferred(() => formatDriveList(response)),
    })
  } catch (error) {
    handleDriveError(error, options, {
      action: 'List',
      notFound: folderUuid ? `Folder '${folderUuid}' not found.` : undefined,
    })
  }
}
