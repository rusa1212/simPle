import type { HanoiMove, HanoiState } from './game.ts'
import { applyMove, minimumMoves, validateMove } from './game.ts'

/** 출발 기둥에서 목표 기둥으로 옮기는 최단 수열을 재귀적으로 생성한다. */
export function solveMoves(diskCount: number, from = 0, to = 2): HanoiMove[] {
  if (!Number.isInteger(diskCount) || diskCount < 1) {
    throw new Error('원반 수는 1 이상의 정수여야 합니다')
  }
  if (from < 0 || from > 2 || to < 0 || to > 2 || from === to) {
    throw new Error('올바르지 않은 기둥입니다')
  }
  if (diskCount === 1) return [{ from, to }]

  const auxiliary = 3 - from - to
  return [
    ...solveMoves(diskCount - 1, from, auxiliary),
    { from, to },
    ...solveMoves(diskCount - 1, auxiliary, to),
  ]
}

export function getHint(state: HanoiState): HanoiMove | null {
  if (state.winner) return null
  const encode = (towers: number[][]) => towers.map((tower) => tower.join(',')).join('|')
  const startKey = encode(state.towers)
  const goalKey = encode([[], [], Array.from({ length: state.diskCount }, (_, index) => state.diskCount - index)])
  if (startKey === goalKey) return null

  const queue: HanoiState[] = [state]
  const seen = new Set([startKey])
  const previous = new Map<string, { key: string, move: HanoiMove }>()

  for (let index = 0; index < queue.length; index++) {
    const current = queue[index]
    const currentKey = encode(current.towers)
    for (let from = 0; from < 3; from++) {
      for (let to = 0; to < 3; to++) {
        if (from === to) continue
        const move = { from, to }
        if (validateMove(current, move) !== null) continue

        const next = applyMove(current, move)
        const nextKey = encode(next.towers)
        if (seen.has(nextKey)) continue

        previous.set(nextKey, { key: currentKey, move })
        if (nextKey === goalKey) {
          let cursor = nextKey
          let firstMove: HanoiMove | null = null
          while (previous.has(cursor)) {
            const step = previous.get(cursor)!
            firstMove = step.move
            if (step.key === startKey) break
            cursor = step.key
          }
          return firstMove
        }

        seen.add(nextKey)
        queue.push(next)
      }
    }
  }
  return null
}

export function assertOptimalSolution(diskCount: number, moves: HanoiMove[]): void {
  if (moves.length !== minimumMoves(diskCount)) {
    throw new Error('해답의 이동 횟수가 최단 횟수가 아닙니다')
  }
}
