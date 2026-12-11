export interface HanoiState {
  diskCount: number
  towers: number[][] // 각 기둥은 가장 아래 원반부터 위 원반 순서
  moveCount: number
  winner: boolean
}

export interface HanoiMove {
  from: number
  to: number
}

export function minimumMoves(diskCount: number): number {
  if (!Number.isInteger(diskCount) || diskCount < 1) {
    throw new Error('원반 수는 1 이상의 정수여야 합니다')
  }
  return (2 ** diskCount) - 1
}

export function createGame(diskCount = 5): HanoiState {
  if (!Number.isInteger(diskCount) || diskCount < 1) {
    throw new Error('원반 수는 1 이상의 정수여야 합니다')
  }
  return {
    diskCount,
    towers: [
      Array.from({ length: diskCount }, (_, index) => diskCount - index),
      [],
      [],
    ],
    moveCount: 0,
    winner: false,
  }
}

/** 이동할 수 없으면 이유를, 가능하면 null을 돌려준다. */
export function validateMove(state: HanoiState, move: HanoiMove): string | null {
  if (state.winner) return '게임이 끝났습니다'
  if (move.from < 0 || move.from > 2 || move.to < 0 || move.to > 2) {
    return '없는 기둥입니다'
  }
  if (move.from === move.to) return '같은 기둥으로는 옮길 수 없습니다'

  const fromTower = state.towers[move.from]
  if (fromTower.length === 0) return '출발 기둥에 원반이 없습니다'

  const disk = fromTower[fromTower.length - 1]
  const toTower = state.towers[move.to]
  const topDisk = toTower[toTower.length - 1]
  if (toTower.length > 0 && disk > topDisk) {
    return '큰 원반을 작은 원반 위에 올릴 수 없습니다'
  }
  return null
}

export function isGameWon(state: HanoiState): boolean {
  return state.towers[2].length === state.diskCount
}

/** 규칙에 맞는 수를 적용한 새 상태를 돌려준다. 원래 상태는 바꾸지 않는다. */
export function applyMove(state: HanoiState, move: HanoiMove): HanoiState {
  const reason = validateMove(state, move)
  if (reason) throw new Error(reason)

  const towers = state.towers.map((tower) => [...tower])
  const disk = towers[move.from].pop()
  if (disk === undefined) throw new Error('출발 기둥에 원반이 없습니다')
  towers[move.to].push(disk)

  const nextState: HanoiState = {
    ...state,
    towers,
    moveCount: state.moveCount + 1,
  }
  nextState.winner = isGameWon(nextState)
  return nextState
}

export function undoMove(state: HanoiState, move: HanoiMove): HanoiState {
  if (move.from < 0 || move.from > 2 || move.to < 0 || move.to > 2) {
    throw new Error('없는 기둥입니다')
  }

  const towers = state.towers.map((tower) => [...tower])
  if (towers[move.to].length === 0) throw new Error('되돌릴 원반이 없습니다')
  const disk = towers[move.to].pop()
  if (disk === undefined) throw new Error('되돌릴 원반이 없습니다')
  towers[move.from].push(disk)

  return {
    ...state,
    towers,
    moveCount: Math.max(0, state.moveCount - 1),
    winner: false,
  }
}
