export interface HanoiRecord {
  moves: number
  completedAt: string
}

export type HanoiRecords = Record<string, HanoiRecord>

export function parseHanoiRecords(value: unknown): HanoiRecords {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}

  const records: HanoiRecords = {}
  for (const [key, candidate] of Object.entries(value)) {
    const diskCount = Number(key)
    if (!Number.isInteger(diskCount) || diskCount < 1) continue
    if (!candidate || typeof candidate !== 'object') continue

    const record = candidate as Partial<HanoiRecord>
    if (!Number.isInteger(record.moves) || (record.moves ?? 0) < 1) continue
    if (typeof record.completedAt !== 'string') continue
    records[String(diskCount)] = {
      moves: record.moves!,
      completedAt: record.completedAt,
    }
  }
  return records
}

export function updateHanoiRecord(
  records: HanoiRecords,
  diskCount: number,
  moves: number,
  completedAt = new Date().toISOString(),
): HanoiRecords {
  const current = records[String(diskCount)]
  if (current && current.moves <= moves) return records
  return {
    ...records,
    [String(diskCount)]: { moves, completedAt },
  }
}
