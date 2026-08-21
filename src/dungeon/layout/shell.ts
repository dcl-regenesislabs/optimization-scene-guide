import { Placement, Quadrant, RoomId } from '../types'

/**
 * The dungeon architecture, assembled the naive way: ~2,570 individually-placed
 * entities — one per floor tile, ceiling tile and wall segment — cycling
 * through duplicated copies of the same five KayKit piece models
 * (anti-patterns #1/#5: no merging anywhere, so renderers and draw calls
 * explode, and the engine downloads and keeps every duplicated file).
 *
 * Grid: KayKit pieces are an exact 4 m kit (floor tiles 4x4 m centered at the
 * origin; walls 4 m wide x 4 m tall x 1 m thick, origin at bottom-center).
 * 16x16 cells of 4 m cover one 64x64 m quadrant; shellLayout() is called once
 * per quadrant with that quadrant's world offset.
 */

const CELL = 4
const WALL_H = 4

const rect = (c0: number, r0: number, c1: number, r1: number) => ({ c0, r0, c1, r1 })

export const ROOM_DEFS: Record<string, { cells: { c0: number; r0: number; c1: number; r1: number }; courses: number; floor: string }> = {
  guardRoom: { cells: rect(0, 0, 3, 3), courses: 1, floor: 'shell/floor_stone' },
  entrance: { cells: rect(4, 0, 10, 3), courses: 1, floor: 'shell/floor_stone' },
  prison: { cells: rect(11, 0, 15, 3), courses: 1, floor: 'shell/floor_stone' },
  library: { cells: rect(0, 4, 6, 7), courses: 1, floor: 'shell/floor_wood' },
  corridor: { cells: rect(7, 4, 8, 11), courses: 1, floor: 'shell/floor_stone' },
  armory: { cells: rect(9, 4, 15, 7), courses: 1, floor: 'shell/floor_stone' },
  vault: { cells: rect(0, 8, 6, 11), courses: 1, floor: 'shell/floor_stone' },
  crypt: { cells: rect(9, 8, 15, 11), courses: 1, floor: 'shell/floor_stone' },
  boss: { cells: rect(2, 12, 13, 15), courses: 2, floor: 'shell/floor_stone' }
}

// Doorways between rooms: pairs of adjacent cells whose shared edge gets a
// doorway piece instead of a wall. The corridor-to-boss entry is a grand
// double doorway with arched windows above it (KayKit's wall_arched is a
// wall pierced by a WINDOW — solid below ~0.7 m — so it can never be the
// walk-through piece itself).
const DOORS: { a: [number, number]; b: [number, number]; piece: string; upper?: string }[] = [
  { a: [3, 1], b: [4, 1], piece: 'shell/doorway_open' }, // guard <-> entrance
  { a: [10, 1], b: [11, 1], piece: 'shell/doorway_open' }, // entrance <-> prison
  { a: [7, 3], b: [7, 4], piece: 'shell/doorway_open' }, // entrance <-> corridor
  { a: [6, 5], b: [7, 5], piece: 'shell/doorway_open' }, // library <-> corridor
  { a: [8, 5], b: [9, 5], piece: 'shell/doorway_open' }, // corridor <-> armory
  { a: [6, 9], b: [7, 9], piece: 'shell/doorway_open' }, // vault <-> corridor
  { a: [8, 9], b: [9, 9], piece: 'shell/doorway_open' }, // corridor <-> crypt
  { a: [7, 11], b: [7, 12], piece: 'shell/doorway_open', upper: 'shell/arch' }, // corridor <-> boss
  { a: [8, 11], b: [8, 12], piece: 'shell/doorway_open', upper: 'shell/arch' }
]

/**
 * A cut in a quadrant's OUTER wall, connecting it to the neighboring quadrant.
 * The two quadrants each own one of the two coincident boundary walls: the one
 * with `piece` set places the doorway, the one without skips its wall entirely
 * (otherwise the doorway would be bricked over by the neighbor's wall).
 */
export interface ShellOpening {
  /** grid cell (column, row), quadrant-local */
  cell: [number, number]
  /** which edge of that cell the opening cuts through */
  edge: 'e' | 'n' | 'w' | 's'
  /** doorway piece to place; omitted = leave the gap empty */
  piece?: string
}

function buildGrid(): (string | null)[][] {
  const grid: (string | null)[][] = Array.from({ length: 16 }, () => Array(16).fill(null))
  for (const [id, def] of Object.entries(ROOM_DEFS)) {
    for (let r = def.cells.r0; r <= def.cells.r1; r++)
      for (let c = def.cells.c0; c <= def.cells.c1; c++) grid[r][c] = id
  }
  return grid
}

function doorFor(ca: [number, number], cb: [number, number]) {
  return (
    DOORS.find(
      (door) =>
        (door.a[0] === ca[0] && door.a[1] === ca[1] && door.b[0] === cb[0] && door.b[1] === cb[1]) ||
        (door.a[0] === cb[0] && door.a[1] === cb[1] && door.b[0] === ca[0] && door.b[1] === ca[1])
    ) ?? null
  )
}

export function shellLayout(quadrant: Quadrant, openings: ShellOpening[] = [], fileSeed = 0): Placement[] {
  const grid = buildGrid()
  const roomAt = (c: number, r: number) => (c < 0 || c > 15 || r < 0 || r > 15 ? null : grid[r][c])
  const coursesOf = (room: string | null) => (room ? ROOM_DEFS[room].courses : 0)
  const fileCounters: Record<string, number> = {}
  const placements: Placement[] = []

  const put = (model: string, x: number, y: number, z: number, rotY = 0, rotX = 0, room: string) => {
    // seeding the counter per quadrant shifts which duplicated file lands
    // where, so the four quadrants don't tile byte-identically
    const file = (fileCounters[model] = (fileCounters[model] ?? fileSeed) + 1)
    placements.push({
      model,
      file,
      position: { x: x + quadrant.dx, y, z: z + quadrant.dz },
      rotationY: rotY,
      rotationX: rotX,
      room: `${quadrant.id}/${room}` as RoomId
    })
  }

  for (let r = 0; r < 16; r++) {
    for (let c = 0; c < 16; c++) {
      const room = roomAt(c, r)
      const cx = c * CELL + CELL / 2
      const cz = r * CELL + CELL / 2
      if (room) {
        // floor (tile top surface ~0.05 above origin, above the default ground)
        put(ROOM_DEFS[room].floor, cx, 0.05, cz, 0, 0, room)
        // ceiling: floor tile flipped upside-down at wall-top height
        put('shell/floor_stone', cx, WALL_H * ROOM_DEFS[room].courses, cz, 0, 180, room)
      }

      // walls own the edges to the east (c+1) and north (r+1) plus the outer
      // west/south edges, so every boundary is emitted exactly once.
      const edges: { id: ShellOpening['edge']; other: [number, number]; vertical: boolean; pos: [number, number] }[] = [
        { id: 'e', other: [c + 1, r], vertical: true, pos: [(c + 1) * CELL, r * CELL + CELL / 2] },
        { id: 'n', other: [c, r + 1], vertical: false, pos: [c * CELL + CELL / 2, (r + 1) * CELL] }
      ]
      if (c === 0) edges.push({ id: 'w', other: [-1, r], vertical: true, pos: [0, r * CELL + CELL / 2] })
      if (r === 0) edges.push({ id: 's', other: [c, -1], vertical: false, pos: [c * CELL + CELL / 2, 0] })

      for (const edge of edges) {
        const otherRoom = roomAt(...edge.other)
        if (room === otherRoom) continue
        const opening = openings.find((o) => o.cell[0] === c && o.cell[1] === r && o.edge === edge.id)
        const storeys = Math.max(coursesOf(room), coursesOf(otherRoom))
        const rotY = edge.vertical ? 90 : 0
        const door = doorFor([c, r], edge.other)
        const wallRoom = room ?? otherRoom ?? 'entrance'
        for (let level = 0; level < storeys; level++) {
          if (level === 0 && opening && !opening.piece) continue
          const piece =
            level === 0 ? (opening?.piece ?? door?.piece ?? 'shell/wall') : (door?.upper ?? 'shell/wall')
          put(piece, edge.pos[0], level * WALL_H, edge.pos[1], rotY, 0, wallRoom)
        }
      }
    }
  }
  return placements
}
