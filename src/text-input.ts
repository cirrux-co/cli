import { readFileSync } from 'node:fs'
import { ExitCode } from './exit-codes.js'
import { outputError, type OutputOptions } from './output.js'

export async function readStdin(): Promise<string> {
  const chunks: Buffer[] = []
  for await (const chunk of process.stdin) {
    chunks.push(Buffer.from(chunk))
  }
  return Buffer.concat(chunks).toString('utf8')
}

/** The content of a flag such as --markdown: the file at `path`, or stdin when `path` is `-`. */
export async function readTextInput(
  path: string,
  options: OutputOptions,
  { flag, format }: { flag: string; format: string },
): Promise<string> {
  if (path !== '-') return readFileSync(path, 'utf-8')

  if (process.stdin.isTTY) {
    outputError(`${flag} - reads the body from stdin, but nothing was piped in.`, {
      ...options,
      code: ExitCode.USAGE_ERROR,
      hint: `Pipe the ${format} in, or pass a file path to ${flag}.`,
      errorType: 'usage_error',
    })
  }

  return readStdin()
}
