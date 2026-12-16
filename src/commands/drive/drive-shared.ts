import { handleApiError, type ApiErrorRule } from '../../api-errors.js'
import { ExitCode } from '../../exit-codes.js'
import { type OutputOptions } from '../../output.js'

export interface DriveFile {
  object: string
  uuid: string
  folder_uuid: string | null
  name: string
  /** The file in the Drive app, to hand to a person. */
  url: string
  content_type: string
  file_size_bytes: number
  upload_status: string
  created_at: string
  updated_at: string
}

export interface DriveFolder {
  object: string
  uuid: string
  parent_uuid: string | null
  name: string
  url: string
  color: string | null
}

export interface DrivePublicLink {
  object: string
  uuid: string
  resource_type: string
  resource_uuid: string
  token: string
  url: string
  status: string
  created_at: string
  updated_at: string
}

export interface DriveAccessGrant {
  object: string
  uuid: string
  principal_type: string
  principal_user_uuid: string | null
  principal_email: string | null
  role: string
  status: string
}

export interface DriveSharing {
  object: string
  resource_type: string
  resource_uuid: string
  accesses: DriveAccessGrant[]
  public_link: DrivePublicLink | null
}

/** Resolve the public API path segment for a resource kind. */
export function resourceKind(options: { folder?: boolean }): 'files' | 'folders' {
  return options.folder ? 'folders' : 'files'
}

/**
 * The chunked multipart route takes 4,000 GiB from a client that joins chunks into parts, as the
 * CLI does (server-enforced; the web app keeps to 2 GiB).
 */
export const DRIVE_MAX_BYTES = 4000 * 1024 * 1024 * 1024
export const DRIVE_MAX_LABEL = '4000 GB'

/** How many presigned part URLs to ask for at a time. */
export const PART_URL_BATCH = 100

export interface PartUrl {
  part_number: number
  url: string
}

/**
 * Hands out presigned part URLs, fetching them a batch at a time as the upload reaches them.
 * They expire after an hour, so fetching every one up front would fail any upload that takes
 * longer than that.
 */
export function partUrlSource(
  fetchBatch: (partNumbers: number[]) => Promise<PartUrl[]>,
  partCount: number,
): (partNumber: number) => Promise<string> {
  const urls = new Map<number, string>()
  return async (partNumber) => {
    if (!urls.has(partNumber)) {
      urls.clear()
      const last = Math.min(partNumber + PART_URL_BATCH - 1, partCount)
      const numbers = Array.from({ length: last - partNumber + 1 }, (_, i) => partNumber + i)
      for (const part of await fetchBatch(numbers)) urls.set(part.part_number, part.url)
    }
    const url = urls.get(partNumber)
    if (!url) throw new Error(`Missing presigned URL for part ${partNumber}.`)
    return url
  }
}

export type MoveDestination =
  | { ok: true; value: string | null }
  | { ok: false; message: string }

/**
 * Resolve a move destination from `--to`/`--root`. They are mutually
 * exclusive and exactly one is required; `--root` resolves to null (the root),
 * `--to` to the target folder UUID.
 */
export function resolveMoveDestination(options: { to?: string; root?: boolean }): MoveDestination {
  if (options.root && options.to) {
    return { ok: false, message: 'Use either --to <folder-uuid> or --root, not both.' }
  }
  if (!options.root && !options.to) {
    return {
      ok: false,
      message: 'Specify a destination with --to <folder-uuid> (or --root to move to the root).',
    }
  }
  return { ok: true, value: options.root ? null : (options.to as string) }
}

export { requireCredentials } from '../../session.js'

const FILE_TOO_LARGE = `file is too large (${DRIVE_MAX_LABEL} max).`

// Drive's exceptions to the standard ladder. `name_taken` is the one that
// justifies the mechanism: the API answers 422, but a name collision is a
// conflict the caller resolves by picking another name, not a malformed
// request, so it exits 5 rather than 2.
export const DRIVE_ERROR_RULES: ApiErrorRule[] = [
  // A bare 413 comes from the ingress, with no JSON body to carry a code.
  { status: 413, exitCode: ExitCode.USAGE_ERROR, errorType: 'file_too_large', reason: FILE_TOO_LARGE },
  { errorCode: 'file_too_large', exitCode: ExitCode.USAGE_ERROR, reason: FILE_TOO_LARGE },
  {
    errorCode: 'storage_limit_exceeded',
    exitCode: ExitCode.USAGE_ERROR,
    reason: 'the workspace storage limit has been reached.',
  },
  {
    errorCode: 'invalid_move',
    exitCode: ExitCode.USAGE_ERROR,
    reason: 'a folder cannot be moved into itself or one of its own subfolders.',
  },
  {
    errorCode: 'public_link_exists',
    exitCode: ExitCode.CONFLICT,
    reason: 'a public link already exists for this resource.',
    hint: "Use 'cirrux drive share get' to see it, or revoke it first.",
  },
  {
    errorCode: 'name_taken',
    exitCode: ExitCode.CONFLICT,
    reason: 'a file or folder with that name already exists in this folder.',
    hint: 'Choose a different name and try again.',
  },
]

/** Map a failed Drive API call to a clear message + exit code. */
export function handleDriveError(
  error: unknown,
  options: OutputOptions,
  context: { action: string; notFound?: string },
): never {
  handleApiError(error, options, { ...context, scope: 'Drive', rules: DRIVE_ERROR_RULES })
}
