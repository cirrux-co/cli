import { describe, expect, test } from 'bun:test'
import { chunkRange, partLayout } from './multipart-upload.js'

describe('partLayout', () => {
  test('keeps one chunk per part when the server does not say', () => {
    expect(partLayout({ chunk_size_bytes: 5242880, chunk_count: 13 })).toEqual({ chunksPerPart: 1, partCount: 13 })
  })

  test('takes the server\'s chunks per part and part count', () => {
    expect(partLayout({ chunk_size_bytes: 5242880, chunk_count: 13, chunks_per_part: 12, part_count: 2 })).toEqual({
      chunksPerPart: 12,
      partCount: 2,
    })
  })
})

describe('chunkRange', () => {
  test('puts whole chunks in each part and a shorter run in the last', () => {
    expect(chunkRange(1, 12, 13)).toEqual([0, 12])
    expect(chunkRange(2, 12, 13)).toEqual([12, 13])
  })

  test('is one chunk per part at one chunk per part', () => {
    expect(chunkRange(5, 1, 13)).toEqual([4, 5])
  })
})
