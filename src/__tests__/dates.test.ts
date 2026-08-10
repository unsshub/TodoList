import { describe, it, expect } from 'vitest'
import { addDays, getTodayStr } from '../lib/dates'

describe('addDays', () => {
  it('adds days within the same month', () => {
    expect(addDays('2026-08-10', 1)).toBe('2026-08-11')
  })

  it('rolls across a month boundary', () => {
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01')
  })

  it('rolls across a year boundary', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
  })

  it('handles leap years', () => {
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29')
  })

  it('subtracts days', () => {
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
  })
})

describe('getTodayStr', () => {
  it('returns the local date in YYYY-MM-DD format', () => {
    const now = new Date()
    const expected = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, '0'),
      String(now.getDate()).padStart(2, '0'),
    ].join('-')
    expect(getTodayStr()).toBe(expected)
  })
})
