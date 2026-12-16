import { statSync } from 'node:fs'
import { authedRequest, authedRequestVoid } from '../../api.js'
import { ExitCode } from '../../exit-codes.js'
import { output, outputError, type OutputOptions } from '../../output.js'
import { contentModifiedAt } from './content-date.js'
import { decodeDataKey } from './crypto.js'
import { DRIVE_MAX_BYTES, DRIVE_MAX_LABEL, type DriveFile, handleDriveError, type PartUrl, requireCredentials } from './drive-shared.js'
import { type PartLayout, uploadParts } from './multipart-upload.js'

interface ReplaceOptions extends OutputOptions {
  file?: string
  contentType?: string
}

interface ReplaceInit extends PartLayout {
  file_uuid: string
  version_uuid: string
  data_key: string
  s3_upload_id: string
}

export async function driveReplaceCommand(uuid: string, options: ReplaceOptions): Promise<void> {
  requireCredentials(options)

  if (!options.file) {
    outputError('Missing --file <path>.', {
      ...options,
      code: ExitCode.USAGE_ERROR,
      hint: 'Provide the replacement file with --file.',
      errorType: 'usage_error',
    })
  }

  let size: number
  let modifiedAt: string | undefined
  try {
    const stats = statSync(options.file)
    size = stats.size
    modifiedAt = contentModifiedAt(stats)
  } catch (error) {
    return outputError(`Cannot read file '${options.file}': ${error instanceof Error ? error.message : String(error)}`, {
      ...options,
      code: ExitCode.USAGE_ERROR,
      errorType: 'usage_error',
    })
  }

  if (size === 0) {
    outputError('Cannot replace with an empty file.', {
      ...options,
      code: ExitCode.USAGE_ERROR,
      errorType: 'usage_error',
    })
  }

  if (size > DRIVE_MAX_BYTES) {
    outputError(`File is too large (${DRIVE_MAX_LABEL} max).`, {
      ...options,
      code: ExitCode.USAGE_ERROR,
      errorType: 'file_too_large',
    })
  }

  try {
    const file = await replaceFile({ uuid, path: options.file, contentType: options.contentType, size, modifiedAt, options })
    output(file as unknown as Record<string, unknown>, {
      ...options,
      text: () => `Replaced ${file.name} (${file.uuid})`,
      quietValue: () => file.uuid,
    })
  } catch (error) {
    handleDriveError(error, options, {
      action: 'Replace',
      notFound: `File '${uuid}' not found.`,
    })
  }
}

// Uploads a new version of an existing file: init → presign parts → encrypt+PUT
// each part straight to S3 → complete (which promotes it and returns the file).
// The current version stays live until `complete`, so a failure means the
// replace did not land — we abort the staged version, leaving the file intact.
async function replaceFile(args: {
  uuid: string
  path: string
  contentType: string | undefined
  size: number
  modifiedAt: string | undefined
  options: ReplaceOptions
}): Promise<DriveFile> {
  const { uuid, path, contentType, size, modifiedAt, options } = args

  const body: Record<string, unknown> = { plaintext_size_bytes: size, content_modified_at: modifiedAt, multi_chunk_parts: true }
  if (contentType) body.content_type = contentType

  const init = await authedRequest<ReplaceInit>(`public_api/v1/drive/files/${encodeURIComponent(uuid)}/replace`, {
    method: 'POST',
    body,
  })

  try {
    const parts = await uploadParts({
      path,
      key: decodeDataKey(init.data_key),
      fileUuid: init.file_uuid,
      init,
      fetchUrls: async (partNumbers) => {
        const { part_urls: partUrls } = await authedRequest<{ part_urls: PartUrl[] }>(
          `public_api/v1/drive/files/${encodeURIComponent(uuid)}/replace/part_urls`,
          { method: 'POST', body: { part_numbers: partNumbers } },
        )
        return partUrls
      },
      onProgress: (done, total) => reportProgress(options, done, total),
    })

    return await authedRequest<DriveFile>(
      `public_api/v1/drive/files/${encodeURIComponent(uuid)}/replace/complete`,
      { method: 'POST', body: { parts } },
    )
  } catch (error) {
    await abortQuietly(uuid)
    throw error
  }
}

async function abortQuietly(uuid: string): Promise<void> {
  try {
    await authedRequestVoid(`public_api/v1/drive/files/${encodeURIComponent(uuid)}/replace/abort`, { method: 'POST' })
  } catch {
    // Best-effort cleanup: the version cleaner cron sweeps abandoned replacements anyway.
  }
}

function reportProgress(options: ReplaceOptions, done: number, total: number): void {
  if (options.json || options.quiet || total <= 1 || !process.stderr.isTTY) return
  process.stderr.write(`\rReplacing part ${done}/${total}…`)
  if (done === total) process.stderr.write('\n')
}
