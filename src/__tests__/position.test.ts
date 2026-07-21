import { describe, it, expect } from 'vitest'
import { calcInsertPosition } from '../lib/position'

describe('calcInsertPosition', () => {
  it('returns 0 for empty list', () => {
    expect(calcInsertPosition([], 0)).toBe(0)
  })

  it('inserts at start using midpoint of first task position', () => {
    const tasks = [{ position: 10 }]
    expect(calcInsertPosition(tasks, 0)).toBe(5)
  })

  it('inserts at end as last + 1', () => {
    const tasks = [{ position: 10 }]
    expect(calcInsertPosition(tasks, 1)).toBe(11)
  })

  it('inserts between two tasks using midpoint', () => {
    const tasks = [{ position: 10 }, { position: 20 }]
    expect(calcInsertPosition(tasks, 1)).toBe(15)
  })

  it('inserts before first task of many', () => {
    const tasks = [{ position: 5 }, { position: 10 }, { position: 20 }]
    expect(calcInsertPosition(tasks, 0)).toBe(2.5)
  })

  it('inserts after last task of many', () => {
    const tasks = [{ position: 5 }, { position: 10 }, { position: 20 }]
    expect(calcInsertPosition(tasks, 3)).toBe(21)
  })

  it('clamps negative index to 0', () => {
    const tasks = [{ position: 10 }]
    expect(calcInsertPosition(tasks, -1)).toBe(5)
  })

  it('clamps over-large index to tasks.length', () => {
    const tasks = [{ position: 10 }]
    expect(calcInsertPosition(tasks, 999)).toBe(11)
  })
})
