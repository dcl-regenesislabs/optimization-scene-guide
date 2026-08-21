import { BaseRoomId, QuadrantId, QUADRANTS, RoomId } from './types'
import { ROOM_DEFS } from './layout/shell'

/**
 * Room adjacency graph for visibility culling.
 *
 * Two rooms are adjacent when their cell rectangles in the 4 m grid touch
 * along an edge (sharing a wall or doorway). Boundary walls are emitted by
 * exactly one of the two rooms, so a wall-sharing neighbor must stay visible
 * or the player sees holes through the missing wall.
 *
 * The four inter-quadrant doorways are added by hand because they connect
 * rooms that live in different 64x64 m grids.
 */

const baseIds = Object.keys(ROOM_DEFS) as BaseRoomId[]

function rectsTouch(
  a: { c0: number; r0: number; c1: number; r1: number },
  b: { c0: number; r0: number; c1: number; r1: number }
): boolean {
  const columnsOverlap = a.c0 <= b.c1 && a.c1 >= b.c0
  const rowsOverlap = a.r0 <= b.r1 && a.r1 >= b.r0
  // edges are adjacent when one rect ends exactly where the other starts
  const touchVertically = a.c1 + 1 === b.c0 || b.c1 + 1 === a.c0
  const touchHorizontally = a.r1 + 1 === b.r0 || b.r1 + 1 === a.r0
  return (touchVertically && rowsOverlap) || (touchHorizontally && columnsOverlap)
}

const baseAdjacency: Record<BaseRoomId, BaseRoomId[]> = (() => {
  const adj: Partial<Record<BaseRoomId, BaseRoomId[]>> = {}
  for (const id of baseIds) adj[id] = []
  for (let i = 0; i < baseIds.length; i++) {
    for (let j = i + 1; j < baseIds.length; j++) {
      const a = baseIds[i]
      const b = baseIds[j]
      if (rectsTouch(ROOM_DEFS[a].cells, ROOM_DEFS[b].cells)) {
        adj[a]!.push(b)
        adj[b]!.push(a)
      }
    }
  }
  for (const id of baseIds) adj[id]!.sort()
  return adj as Record<BaseRoomId, BaseRoomId[]>
})()

export const ADJACENCY: Record<RoomId, RoomId[]> = (() => {
  const adj = {} as Record<RoomId, RoomId[]>
  for (const q of QUADRANTS) {
    for (const base of baseIds) {
      adj[`${q.id}/${base}` as RoomId] = baseAdjacency[base].map((n) => `${q.id}/${n}` as RoomId)
    }
  }

  function link(a: RoomId, b: RoomId) {
    adj[a].push(b)
    adj[b].push(a)
  }

  // inter-quadrant doorway links (one quadrant owns the doorway piece, the
  // neighbor leaves a gap, but visually they are one opening)
  link('sw/boss', 'nw/entrance')
  link('sw/crypt', 'se/vault')
  link('se/boss', 'ne/entrance')
  link('nw/crypt', 'ne/vault')

  for (const id of Object.keys(adj) as RoomId[]) adj[id].sort()
  return adj
})()

/** Two-hop closure: current room + its adjacent rooms + their adjacent rooms. */
export function visibleFrom(room: RoomId): Set<RoomId> {
  const result = new Set<RoomId>()
  result.add(room)
  for (const neighbor of ADJACENCY[room] ?? []) {
    result.add(neighbor)
    for (const second of ADJACENCY[neighbor] ?? []) result.add(second)
  }
  return result
}
