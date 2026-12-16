import { closeSync, openSync, readSync } from 'node:fs'
import { putToPresignedUrl } from '../../api.js'
import { buildAad, buildHeader, encryptChunk, packChunk, randomIv } from './crypto.js'
import { partUrlSource, type PartUrl } from './drive-shared.js'

/** What an upload or replace init answers about the parts to send. */
export interface PartLayout {
  chunk_size_bytes: number
  chunk_count: number
  /** Absent from a server that predates joined chunks: one chunk per part. */
  chunks_per_part?: number
  part_count?: number
}

export interface CompletedPart {
  part_number: number
  etag: string
}

/** The chunk indexes, end exclusive, that go into one part (numbered from 1). */
export function chunkRange(partNumber: number, chunksPerPart: number, chunkCount: number): [number, number] {
  const first = (partNumber - 1) * chunksPerPart
  return [first, Math.min(first + chunksPerPart, chunkCount)]
}

export function partLayout(init: PartLayout): { chunksPerPart: number; partCount: number } {
  const chunksPerPart = init.chunks_per_part ?? 1
  return { chunksPerPart, partCount: init.part_count ?? Math.ceil(init.chunk_count / chunksPerPart) }
}

/**
 * Reads the file one part at a time, encrypts each chunk of it, and PUTs the part to its presigned
 * URL. A part is chunks_per_part whole chunks, the header in front of the first, so memory holds
 * one part (60 MiB at 12 chunks).
 */
export async function uploadParts(opts: {
  path: string
  key: Buffer
  fileUuid: string
  init: PartLayout
  fetchUrls: (partNumbers: number[]) => Promise<PartUrl[]>
  onProgress: (done: number, total: number) => void
}): Promise<CompletedPart[]> {
  const { chunk_size_bytes: chunkSize, chunk_count: chunkCount } = opts.init
  const { chunksPerPart, partCount } = partLayout(opts.init)
  const urlFor = partUrlSource(opts.fetchUrls, partCount)
  const readBuffer = Buffer.allocUnsafe(chunkSize)
  const parts: CompletedPart[] = []

  const fd = openSync(opts.path, 'r')
  try {
    for (let partNumber = 1; partNumber <= partCount; partNumber++) {
      const [first, end] = chunkRange(partNumber, chunksPerPart, chunkCount)
      const pieces: Buffer[] = partNumber === 1 ? [buildHeader(chunkSize)] : []
      for (let i = first; i < end; i++) {
        const bytesRead = readSync(fd, readBuffer, 0, chunkSize, i * chunkSize)
        const iv = randomIv()
        const aad = buildAad({ fileUuid: opts.fileUuid, chunkIndex: i, chunkCount, plaintextChunkSize: bytesRead })
        const encrypted = encryptChunk({ key: opts.key, iv, aad, plaintext: readBuffer.subarray(0, bytesRead) })
        pieces.push(packChunk(iv, encrypted))
      }

      const etag = await putToPresignedUrl(await urlFor(partNumber), Buffer.concat(pieces))
      parts.push({ part_number: partNumber, etag })
      opts.onProgress(partNumber, partCount)
    }
  } finally {
    closeSync(fd)
  }
  return parts
}
