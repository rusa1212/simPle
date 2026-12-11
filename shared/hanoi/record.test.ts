import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseHanoiRecords, updateHanoiRecord } from './record.ts'

test('기록이 없거나 잘못된 형식이면 빈 기록을 돌려준다', () => {
  assert.deepEqual(parseHanoiRecords(null), {})
  assert.deepEqual(parseHanoiRecords([]), {})
  assert.deepEqual(parseHanoiRecords({ 3: { moves: 0, completedAt: 'bad' } }), {})
  assert.deepEqual(parseHanoiRecords({ 3: { moves: 7, completedAt: '2026-12-11' } }), {
    3: { moves: 7, completedAt: '2026-12-11' },
  })
})

test('기존 기록보다 이동 횟수가 적을 때만 갱신한다', () => {
  const first = updateHanoiRecord({}, 5, 31, '2026-12-11T10:00:00Z')
  assert.deepEqual(first['5'], { moves: 31, completedAt: '2026-12-11T10:00:00Z' })
  assert.equal(updateHanoiRecord(first, 5, 40), first)
  assert.deepEqual(
    updateHanoiRecord(first, 5, 29, '2026-12-11T11:00:00Z')['5'],
    { moves: 29, completedAt: '2026-12-11T11:00:00Z' },
  )
})
