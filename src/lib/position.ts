import type { Task } from './types'

export function calcInsertPosition(tasks: Pick<Task, 'position'>[], insertBeforeIndex: number): number {
  if (tasks.length === 0) return 0
  const clampedIndex = Math.max(0, Math.min(insertBeforeIndex, tasks.length))
  if (clampedIndex === 0) return tasks[0].position / 2
  if (clampedIndex >= tasks.length) return tasks[tasks.length - 1].position + 1
  return (tasks[clampedIndex - 1].position + tasks[clampedIndex].position) / 2
}
