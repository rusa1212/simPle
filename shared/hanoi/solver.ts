import type { HanoiMove, HanoiState } from './game.ts'
import { minimumMoves } from './game.ts'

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

  const solution = solveMoves(state.diskCount)
  const initial = Array.from({ length: state.diskCount }, (_, index) => state.diskCount - index)
  const needsReset = !(
    state.towers[0].length === initial.length &&
    state.towers[0].every((disk, index) => disk === initial[index])
  )

  if (needsReset) {
    for (const move of solution) {
      const disk = state.towers[move.from].at(-1)
      if (disk !== undefined) {
        const toTop = state.towers[move.to].at(-1)
        if (toTop === undefined || disk < toTop) return move
      }
    }
    return null
  }

  return solution[Math.min(state.moveCount, solution.length - 1)] ?? null
}

export function assertOptimalSolution(diskCount: number, moves: HanoiMove[]): void {
  if (moves.length !== minimumMoves(diskCount)) {
    throw new Error('해답의 이동 횟수가 최단 횟수가 아닙니다')
  }
}
