import { expect, test } from 'bun:test'
import { parsePriority, priorityPrefix } from './priority.js'

test('parsePriority takes the four levels, any case, and none to clear', () => {
  expect(parsePriority('High')).toEqual({ ok: true, priority: 'high' })
  expect(parsePriority(' urgent ')).toEqual({ ok: true, priority: 'urgent' })
  expect(parsePriority('none')).toEqual({ ok: true, priority: null })
})

test('parsePriority names the levels when it does not know the value', () => {
  expect(parsePriority('2')).toEqual({
    ok: false,
    message: "Unknown priority '2'. Use one of: urgent, high, medium, low, none.",
  })
})

test('priorityPrefix says what was set', () => {
  expect(priorityPrefix('low')).toBe('Priority low:')
  expect(priorityPrefix(null)).toBe('Priority cleared:')
})
