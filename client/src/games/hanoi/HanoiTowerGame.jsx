import { useEffect, useState } from 'react'
import {
  applyMove,
  createGame,
  getHint,
  minimumMoves,
  parseHanoiRecords,
  updateHanoiRecord,
  validateMove,
} from '@hanoi'
import './HanoiTowerGame.css'

const TOWER_NAMES = ['출발', '보조', '목표']
const RECORDS_KEY = 'simple-hanoi-records-v1'

function loadRecords() {
  try {
    const value = localStorage.getItem(RECORDS_KEY)
    return value ? parseHanoiRecords(JSON.parse(value)) : {}
  } catch {
    return {}
  }
}

function HanoiTowerGame() {
  const [diskCount, setDiskCount] = useState(5)
  const [history, setHistory] = useState(() => [{ state: createGame(5), move: null }])
  const [selectedTower, setSelectedTower] = useState(null)
  const [notice, setNotice] = useState(null)
  const [isAutoSolving, setIsAutoSolving] = useState(false)
  const [records, setRecords] = useState(loadRecords)

  const state = history.at(-1).state
  const minimum = minimumMoves(diskCount)
  const canUndo = history.length > 1
  const record = records[String(diskCount)]

  useEffect(() => {
    if (!state.winner) return
    setRecords((current) => {
      const next = updateHanoiRecord(current, diskCount, state.moveCount)
      if (next === current) return current
      try {
        localStorage.setItem(RECORDS_KEY, JSON.stringify(next))
      } catch {
        // 저장 불가 환경에서도 게임은 계속 플레이할 수 있다.
      }
      return next
    })
  }, [diskCount, state.moveCount, state.winner])

  const newGame = (count = diskCount) => {
    setHistory([{ state: createGame(count), move: null }])
    setSelectedTower(null)
    setNotice(null)
    setIsAutoSolving(false)
  }

  const changeDiskCount = (count) => {
    setDiskCount(count)
    newGame(count)
  }

  const undo = () => {
    if (!canUndo) return
    setHistory((current) => current.slice(0, -1))
    setSelectedTower(null)
    setNotice(null)
    setIsAutoSolving(false)
  }

  const moveToTower = (to) => {
    if (state.winner || selectedTower === null) return
    if (selectedTower === to) {
      setSelectedTower(null)
      setNotice(null)
      return
    }

    const move = { from: selectedTower, to }
    const reason = validateMove(state, move)
    if (reason) {
      setNotice({ text: reason, error: true })
      setSelectedTower(null)
      return
    }

    const nextState = applyMove(state, move)
    setHistory((current) => [...current, { state: nextState, move }])
    setSelectedTower(null)
    setIsAutoSolving(false)
    setNotice(
      nextState.winner
        ? { text: `완성했습니다! ${nextState.moveCount}번 이동했습니다.`, error: false }
        : null,
    )
  }

  const moveFromTowerTo = (from, to) => {
    if (state.winner || from === to) {
      setSelectedTower(null)
      return
    }

    const move = { from, to }
    const reason = validateMove(state, move)
    if (reason) {
      setNotice({ text: reason, error: true })
      setSelectedTower(null)
      return
    }

    const nextState = applyMove(state, move)
    setHistory((current) => [...current, { state: nextState, move }])
    setSelectedTower(null)
    setIsAutoSolving(false)
    setNotice(
      nextState.winner
        ? { text: `완성했습니다! ${nextState.moveCount}번 이동했습니다.`, error: false }
        : null,
    )
  }

  const selectTower = (towerIndex) => {
    if (state.winner) return
    setIsAutoSolving(false)
    if (selectedTower === null) {
      if (state.towers[towerIndex].length === 0) {
        setNotice({ text: '원반이 없는 기둥입니다.', error: true })
        return
      }
      setSelectedTower(towerIndex)
      setNotice(null)
      return
    }
    moveToTower(towerIndex)
  }

  const showHint = () => {
    setIsAutoSolving(false)
    const hint = getHint(state)
    if (!hint) {
      setNotice({ text: state.winner ? '이미 완성했습니다.' : '다음 이동을 찾지 못했습니다.', error: false })
      return
    }
    setNotice({
      text: `힌트: ${TOWER_NAMES[hint.from]} 기둥에서 ${TOWER_NAMES[hint.to]} 기둥으로 옮기세요.`,
      error: false,
    })
  }

  useEffect(() => {
    if (!isAutoSolving || state.winner) return undefined
    const timeout = window.setTimeout(() => {
      const hint = getHint(state)
      if (!hint) {
        setIsAutoSolving(false)
        return
      }
      const nextState = applyMove(state, hint)
      setHistory((current) => [...current, { state: nextState, move: hint }])
      setSelectedTower(null)
      if (nextState.winner) {
        setIsAutoSolving(false)
        setNotice({
          text: `완성했습니다! ${nextState.moveCount}번 이동했습니다.`,
          error: false,
        })
      }
    }, 450)
    return () => window.clearTimeout(timeout)
  }, [isAutoSolving, state])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.target instanceof HTMLElement && event.target.closest('input, select, textarea')) return
      if ((event.ctrlKey || event.metaKey) && (event.key === 'z' || event.key === 'Z')) {
        event.preventDefault()
        undo()
      } else if (event.key === 'r' || event.key === 'R') {
        newGame()
      } else if (event.key === '1' || event.key === '2' || event.key === '3') {
        selectTower(Number(event.key) - 1)
      } else if (event.key === 'Escape') {
        setSelectedTower(null)
        setNotice(null)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  return (
    <main className="hanoi-app">
      <header className="hanoi-header">
        <div className="hanoi-title">
          <a className="back-link" href="#/">← 게임 목록</a>
          <h1>하노이 타워</h1>
        </div>
        <div className="hanoi-actions">
          <label>
            원반
            <select
              value={diskCount}
              onChange={(event) => changeDiskCount(Number(event.target.value))}
            >
              {Array.from({ length: 6 }, (_, index) => index + 3).map((count) => (
                <option key={count} value={count}>{count}개</option>
              ))}
            </select>
          </label>
          <button type="button" onClick={undo} disabled={!canUndo} title="Ctrl+Z">
            무르기
          </button>
          <button type="button" onClick={showHint} disabled={state.winner}>
            힌트
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedTower(null)
              setNotice(null)
              setIsAutoSolving((solving) => !solving)
            }}
            disabled={state.winner}
          >
            {isAutoSolving ? '자동 해결 중지' : '자동 해결'}
          </button>
          <button type="button" onClick={() => newGame()}>
            새 게임
          </button>
        </div>
      </header>

      <section className="hanoi-status" aria-live="polite">
        <span>이동 <strong>{state.moveCount}</strong></span>
        <span>최단 <strong>{minimum}</strong></span>
        {record && (
          <span>최소 기록 <strong>{record.moves}</strong></span>
        )}
        {notice && (
          <span className={notice.error ? 'hanoi-notice error' : 'hanoi-notice'}>
            {notice.text}
          </span>
        )}
      </section>

      <section className="hanoi-board" aria-label="하노이 타워 보드">
        {state.towers.map((tower, towerIndex) => {
          const topDisk = tower.at(-1)
          return (
            <button
              type="button"
              className={`hanoi-tower ${selectedTower === towerIndex ? 'selected' : ''}`}
              key={towerIndex}
              onClick={() => selectTower(towerIndex)}
              onDragOver={(event) => {
                event.preventDefault()
                event.currentTarget.classList.add('drag-target')
              }}
              onDragLeave={(event) => {
                event.currentTarget.classList.remove('drag-target')
              }}
              onDrop={(event) => {
                event.preventDefault()
                event.currentTarget.classList.remove('drag-target')
                const from = Number(event.dataTransfer.getData('text/plain'))
                if (Number.isInteger(from) && from >= 0 && from <= 2) {
                  moveFromTowerTo(from, towerIndex)
                }
              }}
              aria-label={`${TOWER_NAMES[towerIndex]} 기둥`}
            >
              <span className="tower-name">{TOWER_NAMES[towerIndex]}</span>
              <span className="tower-rod" aria-hidden="true" />
              <span className="tower-disks">
                {tower.map((disk) => (
                  <span
                    key={disk}
                    className={`hanoi-disk disk-${disk} ${disk === topDisk ? 'top-disk' : ''} ${disk === topDisk && selectedTower === towerIndex ? 'selected-disk' : ''}`}
                    style={{ '--disk-size': disk }}
                    title={disk === topDisk ? '이 원반 선택' : '가장 위 원반만 옮길 수 있습니다'}
                    draggable={disk === topDisk}
                    onDragStart={(event) => {
                      if (disk !== topDisk || state.winner) {
                        event.preventDefault()
                        return
                      }
                      setSelectedTower(towerIndex)
                      setNotice(null)
                      event.currentTarget.closest('.hanoi-tower')?.classList.add('drag-source')
                      event.dataTransfer.effectAllowed = 'move'
                      event.dataTransfer.setData('text/plain', String(towerIndex))
                    }}
                    onDragEnd={(event) => {
                      event.currentTarget.closest('.hanoi-tower')?.classList.remove('drag-source')
                    }}
                    onClick={(event) => {
                      event.stopPropagation()
                      if (disk !== topDisk) {
                        setNotice({ text: '가장 위의 원반만 먼저 옮길 수 있습니다.', error: true })
                        return
                      }
                      selectTower(towerIndex)
                    }}
                  />
                ))}
              </span>
              <span className="tower-base" aria-hidden="true" />
            </button>
          )
        })}
      </section>

      {state.winner ? (
        <section className="hanoi-win">
          <h2>완성!</h2>
          <p>
            최단 기록 달성: <strong>{state.moveCount === minimum ? '예' : '아니오'}</strong>
          </p>
          <button type="button" onClick={() => newGame()}>
            다시 하기
          </button>
        </section>
      ) : (
        <p className="hanoi-help">
          원반이나 기둥을 클릭하거나, 원반을 목적지 기둥으로 드래그해서 옮길 수 있습니다. 큰 원반은 작은 원반 위에 올릴 수 없습니다.
        </p>
      )}
    </main>
  )
}

export default HanoiTowerGame
