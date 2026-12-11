import { test } from 'node:test'
import assert from 'node:assert/strict'
import { applyMove, createGame, minimumMoves, undoMove, validateMove } from './game.ts'
import { getHint, solveMoves } from './solver.ts'

test('시작 상태는 원반이 출발 기둥에 큰 원반부터 쌓여 있다', () => {
  const state = createGame(5)
  assert.deepEqual(state.towers, [[5, 4, 3, 2, 1], [], []])
  assert.equal(state.moveCount, 0)
  assert.equal(state.winner, false)
})

test('원반 수별 최단 이동 횟수는 2^n - 1이다', () => {
  assert.equal(minimumMoves(3), 7)
  assert.equal(minimumMoves(4), 15)
  assert.equal(minimumMoves(8), 255)
})

test('빈 기둥이나 작은 원반 위에는 옮길 수 있다', () => {
  let state = createGame(3)
  state = applyMove(state, { from: 0, to: 2 })
  assert.deepEqual(state.towers, [[3, 2], [], [1]])

  state = applyMove(state, { from: 0, to: 1 })
  assert.deepEqual(state.towers, [[3], [2], [1]])
  assert.equal(validateMove(state, { from: 2, to: 1 }), null)
})

test('큰 원반을 작은 원반 위에 올릴 수 없다', () => {
  let state = createGame(3)
  state = applyMove(state, { from: 0, to: 2 })
  assert.equal(
    validateMove(state, { from: 0, to: 2 }),
    '큰 원반을 작은 원반 위에 올릴 수 없습니다',
  )
})

test('출발 기둥이 비거나 같은 기둥을 선택하면 이동할 수 없다', () => {
  const state = createGame(3)
  assert.equal(validateMove(state, { from: 1, to: 2 }), '출발 기둥에 원반이 없습니다')
  assert.equal(validateMove(state, { from: 0, to: 0 }), '같은 기둥으로는 옮길 수 없습니다')
})

test('모든 원반을 목표 기둥으로 옮기면 승리한다', () => {
  let state = createGame(3)
  for (const move of solveMoves(3)) {
    state = applyMove(state, move)
  }
  assert.deepEqual(state.towers, [[], [], [3, 2, 1]])
  assert.equal(state.moveCount, 7)
  assert.equal(state.winner, true)
  assert.equal(validateMove(state, { from: 2, to: 1 }), '게임이 끝났습니다')
})

test('무르기 후 이전 기둥과 이동 횟수가 복원된다', () => {
  const initial = createGame(3)
  const moved = applyMove(initial, { from: 0, to: 1 })
  const restored = undoMove(moved, { from: 0, to: 1 })
  assert.deepEqual(restored.towers, initial.towers)
  assert.equal(restored.moveCount, 0)
  assert.equal(restored.winner, false)
})

test('해답 수열은 규칙을 만족하며 최단 횟수와 같다', () => {
  for (const diskCount of [3, 4, 5]) {
    let state = createGame(diskCount)
    const moves = solveMoves(diskCount)
    assert.equal(moves.length, minimumMoves(diskCount))

    for (const move of moves) {
      assert.equal(validateMove(state, move), null)
      state = applyMove(state, move)
    }
    assert.equal(state.winner, true)
  }
})

test('힌트는 임의의 상태에서 목표까지의 다음 최단 이동을 알려준다', () => {
  const initial = createGame(3)
  const hint = getHint(initial)
  assert.deepEqual(hint, { from: 0, to: 2 })

  let state = initial
  for (let count = 0; count < minimumMoves(3) && !state.winner; count++) {
    const move = getHint(state)
    assert.notEqual(move, null)
    state = applyMove(state, move!)
  }
  assert.equal(state.winner, true)
  assert.equal(state.moveCount, 7)
})

test('진행 중인 상태에서도 힌트가 규칙에 맞는 이동을 반환한다', () => {
  let state = createGame(4)
  state = applyMove(state, { from: 0, to: 1 })
  state = applyMove(state, { from: 0, to: 2 })
  const hint = getHint(state)
  assert.notEqual(hint, null)
  assert.equal(validateMove(state, hint!), null)
})
