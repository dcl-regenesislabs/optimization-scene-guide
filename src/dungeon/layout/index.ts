import { BasePlacement, Placement, Quadrant, QuadrantId, QUADRANTS, RoomId } from '../types'
import { put } from './helpers'
import { shellLayout, ShellOpening } from './shell'

// Rooms below are authored ONCE in quadrant-local coordinates (a 64x64 m
// dungeon), then replicated into all four quadrants at the bottom of this
// file. Coordinates in the section headers are quadrant-local.

// ─── R1 entrance hall (X 16–44, Z 0–16) — spawn is at (30, 1, 8) ─────────
const entrance: BasePlacement[] = [
  ...[18, 22, 26, 34, 38, 42].map((x) => put('props/torch', 'entrance', x, 0.8, { y: 1.4 })),
  put('props/torch', 'entrance', 26.5, 15.2, { y: 1.4, rot: 180 }),
  put('props/torch', 'entrance', 33.5, 15.2, { y: 1.4, rot: 180 }),
  put('props/statue', 'entrance', 18, 13.5, { rot: 180 }),
  put('props/statue', 'entrance', 42, 13.5, { rot: 180 }),
  put('props/knight_statue', 'entrance', 27, 14.3, { rot: 180 }),
  put('props/knight_statue', 'entrance', 33, 14.3, { rot: 180 }),
  put('props/barrel', 'entrance', 17.8, 1.6),
  put('props/barrel', 'entrance', 42.2, 1.9, { rot: 70 }),
  put('props/wall_flag', 'entrance', 24, 15.4, { y: 1.2, rot: 180 }),
  put('props/wall_flag', 'entrance', 36, 15.4, { y: 1.2, rot: 180 }),
  put('furniture/carpet', 'entrance', 30, 8)
]

// ─── R2 guard room (X 0–16, Z 0–16) ───────────────────────────────────────
const guardRoom: BasePlacement[] = [
  put('furniture/tavern_tables', 'guardRoom', 8, 8),
  put('furniture/fireplace', 'guardRoom', 1.5, 8, { rot: 90 }),
  put('props/crate', 'guardRoom', 13.5, 2),
  put('props/crate', 'guardRoom', 14.5, 2.3, { rot: 25 }),
  put('props/crate', 'guardRoom', 14, 2.1, { y: 1.1, rot: 45 }),
  put('props/crate', 'guardRoom', 2, 13.5),
  put('props/crate', 'guardRoom', 3.2, 14, { rot: 60 }),
  put('props/crate', 'guardRoom', 13.8, 13.8, { rot: 10 }),
  put('props/sword', 'guardRoom', 5, 1, { y: 0.15, rot: 15 }),
  put('props/sword', 'guardRoom', 6, 1.3, { y: 0.15, rot: 80 }),
  put('props/sword', 'guardRoom', 10, 14.5, { y: 0.15, rot: 130 }),
  put('props/sword', 'guardRoom', 2, 3, { y: 0.15, rot: 170 }),
  put('props/shield', 'guardRoom', 4, 14.5, { y: 0.2 }),
  put('props/shield', 'guardRoom', 12, 1.2, { y: 0.2, rot: 40 }),
  put('props/torch', 'guardRoom', 4, 0.8, { y: 1.4 }),
  put('props/torch', 'guardRoom', 12, 0.8, { y: 1.4 }),
  put('props/torch', 'guardRoom', 0.8, 4, { y: 1.4, rot: 90 }),
  put('props/torch', 'guardRoom', 0.8, 12, { y: 1.4, rot: 90 })
]

// ─── R3 prison (X 44–64, Z 0–16) — cells along the east wall ──────────────
const prison: BasePlacement[] = [
  put('props/cage', 'prison', 61, 3),
  put('props/cage', 'prison', 61, 8),
  put('props/cage', 'prison', 61, 13),
  put('structure/cell_door', 'prison', 59.5, 3),
  put('structure/cell_door', 'prison', 59.5, 8),
  put('structure/cell_door', 'prison', 59.5, 13),
  put('structure/cell_door', 'prison', 52, 1.2),
  put('creatures/skeleton', 'prison', 61, 8.2, { y: 0.2 }),
  put('creatures/skeleton_hands', 'prison', 50, 12),
  put('props/bones_skull', 'prison', 47, 2.5, { rot: 30 }),
  put('props/bones_skull', 'prison', 53, 5, { rot: 200 }),
  put('props/bones_skull', 'prison', 48, 9, { rot: 90 }),
  put('props/bones_skull', 'prison', 55, 14, { rot: 300 }),
  put('props/bones_skull', 'prison', 46, 13, { rot: 140 }),
  put('props/crate_long', 'prison', 45.5, 1.5),
  put('props/crate_long', 'prison', 45.5, 3.5, { rot: 10 }),
  put('props/torch', 'prison', 48, 0.8, { y: 1.4 }),
  put('props/torch', 'prison', 56, 0.8, { y: 1.4 }),
  put('props/torch', 'prison', 48, 15.2, { y: 1.4, rot: 180 }),
  put('props/torch', 'prison', 56, 15.2, { y: 1.4, rot: 180 })
]

// ─── C1 corridor (X 28–36, Z 16–48) ───────────────────────────────────────
const corridor: BasePlacement[] = [
  ...[20, 26, 32, 38, 44].flatMap((z) => [
    put('props/torch', 'corridor', 29.3, z, { y: 1.4, rot: 90 }),
    put('props/torch', 'corridor', 34.7, z, { y: 1.4, rot: 270 })
  ]),
  put('props/statue', 'corridor', 30.2, 46, { rot: 200 }),
  put('props/statue', 'corridor', 33.8, 46, { rot: 160 }),
  put('furniture/carpet', 'corridor', 32, 24, { rot: 90 }),
  put('furniture/carpet', 'corridor', 32, 40, { rot: 90 })
]

// ─── R5 library (X 0–28, Z 16–32) ─────────────────────────────────────────
const library: BasePlacement[] = [
  put('furniture/study_desk', 'library', 7, 24),
  put('furniture/study_desk', 'library', 21, 24, { rot: 180 }),
  ...[2, 5, 8, 11, 14].map((x) => put('furniture/bookshelf', 'library', x, 16.9)),
  ...[4, 9, 14, 19].map((x) => put('furniture/bookshelf', 'library', x, 31.1, { rot: 180 })),
  put('furniture/bookshelf', 'library', 0.9, 20, { rot: 90 }),
  put('furniture/chair', 'library', 5, 21.5, { rot: 45 }),
  put('furniture/chair', 'library', 9, 26.5, { rot: 220 }),
  put('furniture/chair', 'library', 19, 21.5, { rot: 315 }),
  put('furniture/chair', 'library', 23, 26.5, { rot: 140 }),
  put('furniture/globe', 'library', 14, 28.5),
  put('structure/library_door', 'library', 24, 31.2, { rot: 180 }),
  put('props/torch', 'library', 6, 16.7, { y: 1.4 }),
  put('props/torch', 'library', 20, 16.7, { y: 1.4 }),
  put('props/torch', 'library', 6, 31.3, { y: 1.4, rot: 180 }),
  put('props/torch', 'library', 20, 31.3, { y: 1.4, rot: 180 }),
  put('furniture/carpet', 'library', 14, 24)
]

// ─── R6 armory / forge (X 36–64, Z 16–32) ─────────────────────────────────
const armory: BasePlacement[] = [
  put('furniture/fireplace', 'armory', 62.4, 24, { rot: 270 }),
  put('props/anvil', 'armory', 60, 24, { rot: 90 }),
  put('props/knight_statue', 'armory', 37.5, 30, { rot: 135 }),
  put('props/knight_statue', 'armory', 37.5, 18, { rot: 45 }),
  ...[40, 44, 48, 52].map((x) => put('furniture/weapon_rack', 'armory', x, 16.7)),
  put('props/sword', 'armory', 40, 18, { y: 0.15, rot: 10 }),
  put('props/sword', 'armory', 44, 18.4, { y: 0.15, rot: 75 }),
  put('props/sword', 'armory', 48, 17.8, { y: 0.15, rot: 150 }),
  put('props/sword', 'armory', 52, 18.2, { y: 0.15, rot: 220 }),
  put('props/sword', 'armory', 57, 20, { y: 0.15, rot: 290 }),
  put('props/sword', 'armory', 58, 28, { y: 0.15, rot: 340 }),
  put('props/shield', 'armory', 42, 20, { y: 0.2 }),
  put('props/shield', 'armory', 50, 28, { y: 0.2, rot: 60 }),
  put('props/shield', 'armory', 56, 22, { y: 0.2, rot: 120 }),
  put('props/shield', 'armory', 46, 26, { y: 0.2, rot: 260 }),
  put('props/armor_pickup', 'armory', 50, 24, { y: 0.8 }),
  put('props/barrel', 'armory', 37.6, 17.2),
  put('props/barrel', 'armory', 62.3, 30.2, { rot: 45 }),
  put('props/barrel', 'armory', 61.8, 17.6, { rot: 90 }),
  put('props/crate', 'armory', 58, 30.5),
  put('props/crate', 'armory', 59.2, 30.8, { rot: 30 }),
  put('props/crate', 'armory', 58.6, 30.6, { y: 1.1, rot: 75 }),
  put('props/crate', 'armory', 38, 24, { rot: 15 }),
  put('props/torch', 'armory', 40, 31.3, { y: 1.4, rot: 180 }),
  put('props/torch', 'armory', 48, 31.3, { y: 1.4, rot: 180 }),
  put('props/torch', 'armory', 56, 31.3, { y: 1.4, rot: 180 }),
  put('props/torch', 'armory', 63.2, 20, { y: 1.4, rot: 270 })
]

// ─── R8 treasure vault (X 0–28, Z 32–48) ──────────────────────────────────
// dungeon_clutter alone is a 112k-triangle prop set the player cannot see
// until they walk in — yet it loads (and renders through walls' frustum) from
// scene start (anti-pattern #3).
const vault: BasePlacement[] = [
  put('props/dungeon_clutter', 'vault', 14, 40),
  put('props/chest', 'vault', 4, 33.5, { rot: 180 }),
  put('props/chest', 'vault', 24, 33.5, { rot: 180 }),
  put('props/chest', 'vault', 4, 46.5),
  put('props/chest', 'vault', 24, 46.5),
  put('props/pirate_chest', 'vault', 14, 33.5, { rot: 180 }),
  put('structure/pillar', 'vault', 2.2, 34),
  put('structure/pillar', 'vault', 25.8, 34),
  put('props/glow_skull', 'vault', 1.5, 46.5),
  put('props/glow_skull', 'vault', 26.5, 46.5),
  put('props/torch', 'vault', 7, 32.7, { y: 1.4 }),
  put('props/torch', 'vault', 21, 32.7, { y: 1.4 }),
  put('props/torch', 'vault', 7, 47.3, { y: 1.4, rot: 180 }),
  put('props/torch', 'vault', 21, 47.3, { y: 1.4, rot: 180 })
]

// ─── R7 crypt (X 36–64, Z 32–48) ──────────────────────────────────────────
// the tombs set is 119k triangles on its own.
const crypt: BasePlacement[] = [
  put('props/tombs', 'crypt', 50, 40),
  put('props/crypt_a', 'crypt', 38, 34),
  put('props/crypt_b', 'crypt', 38, 44, { rot: 90 }),
  put('props/crypt_c', 'crypt', 38, 39, { rot: 90 }),
  put('props/french_grave', 'crypt', 38.5, 46.5, { rot: 45 }),
  put('props/bones_skull', 'crypt', 40, 36, { rot: 20 }),
  put('props/bones_skull', 'crypt', 39, 41.5, { rot: 250 }),
  put('props/bones_skull', 'crypt', 41, 46, { rot: 100 }),
  put('props/torch', 'crypt', 44, 32.7, { y: 1.4 }),
  put('props/torch', 'crypt', 56, 32.7, { y: 1.4 }),
  put('props/torch', 'crypt', 44, 47.3, { y: 1.4, rot: 180 }),
  put('props/torch', 'crypt', 56, 47.3, { y: 1.4, rot: 180 })
]

// ─── R9 boss / throne chamber (X 8–56, Z 48–64, double height) ────────────
const boss: BasePlacement[] = [
  put('creatures/king', 'boss', 32, 62, { rot: 180 }),
  put('creatures/ghost', 'boss', 32, 56, { y: 1.2 }),
  put('structure/pillar', 'boss', 16, 52),
  put('structure/pillar', 'boss', 16, 60),
  put('structure/pillar', 'boss', 48, 52),
  put('structure/pillar', 'boss', 48, 60),
  put('fx/brazier_flame', 'boss', 24, 52, { y: 1.1 }),
  put('fx/brazier_flame', 'boss', 40, 52, { y: 1.1 }),
  put('fx/brazier_flame', 'boss', 24, 60, { y: 1.1 }),
  put('fx/brazier_flame', 'boss', 40, 60, { y: 1.1 }),
  put('props/statue', 'boss', 10, 50, { rot: 90 }),
  put('props/statue', 'boss', 54, 50, { rot: 270 }),
  put('props/statue', 'boss', 10, 62, { rot: 135 }),
  put('props/statue', 'boss', 54, 62, { rot: 225 }),
  put('props/wall_flag', 'boss', 20, 63.4, { y: 1.5, rot: 180 }),
  put('props/wall_flag', 'boss', 44, 63.4, { y: 1.5, rot: 180 }),
  // glowing skulls flank the grand double door — with the crimson room light,
  // the "this is the boss room" signal you can read from the corridor
  put('props/glow_skull', 'boss', 26.5, 49.5, { rot: 135 }),
  put('props/glow_skull', 'boss', 37.5, 49.5, { rot: 225 }),
  put('props/torch', 'boss', 12, 48.7, { y: 1.6 }),
  put('props/torch', 'boss', 24, 48.7, { y: 1.6 }),
  put('props/torch', 'boss', 40, 48.7, { y: 1.6 }),
  put('props/torch', 'boss', 52, 48.7, { y: 1.6 }),
  put('props/torch', 'boss', 8.8, 56, { y: 1.6, rot: 90 }),
  put('props/torch', 'boss', 55.2, 56, { y: 1.6, rot: 270 })
]

// everything one quadrant contains, quadrant-local
const QUADRANT_CONTENT: BasePlacement[] = [
  ...entrance,
  ...guardRoom,
  ...prison,
  ...corridor,
  ...library,
  ...armory,
  ...vault,
  ...crypt,
  ...boss
]

// ─── inter-quadrant doorways ──────────────────────────────────────────────
// Each connection cuts through the two coincident outer walls on a quadrant
// boundary: one quadrant places the doorway piece, its neighbor leaves a gap.
// Together they form a loop through all four dungeons:
//   sw/boss → nw/entrance → … → nw/crypt → ne/vault → … → ne/entrance ←
//   se/boss ← … ← se/vault ← sw/crypt
// On interior quadrant boundaries both quadrants would emit a wall at the
// exact same spot (z-fighting), so the east/north-side quadrant skips its
// outer wall wherever its west/south neighbor emits one. The neighbor covers
// west rows 0–11 (guard room / library / vault) and south columns 2–13 (its
// boss room); the remaining corner cells face the neighbor's sealed dead
// corners and must keep their own wall.
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i)
const skipWest: ShellOpening[] = range(0, 11).map((r) => ({ cell: [0, r] as [number, number], edge: 'w' as const }))
const skipSouth: ShellOpening[] = range(2, 13).map((c) => ({ cell: [c, 0] as [number, number], edge: 's' as const }))

const OPENINGS: Record<QuadrantId, ShellOpening[]> = {
  sw: [
    { cell: [7, 15], edge: 'n', piece: 'shell/doorway_open' }, // sw/boss → nw/entrance
    { cell: [15, 9], edge: 'e', piece: 'shell/doorway_open' } // sw/crypt → se/vault
  ],
  se: [
    ...skipWest, // sw owns the shared x=64 wall (and its doorway)
    { cell: [7, 15], edge: 'n', piece: 'shell/doorway_open' } // se/boss → ne/entrance
  ],
  nw: [
    ...skipSouth, // sw owns the shared z=64 wall (and its doorway)
    { cell: [15, 9], edge: 'e', piece: 'shell/doorway_open' } // nw/crypt → ne/vault
  ],
  ne: [
    ...skipWest, // nw owns the shared x=64 wall
    ...skipSouth // se owns the shared z=64 wall
  ]
}

function replicate(content: BasePlacement[], quadrant: Quadrant, quadrantIndex: number): Placement[] {
  return content.map((p) => ({
    ...p,
    room: `${quadrant.id}/${p.room}` as RoomId,
    position: { x: p.position.x + quadrant.dx, y: p.position.y, z: p.position.z + quadrant.dz },
    // file no longer selects a duplicated copy (they were deduplicated away);
    // kept so the layout data stays stable across the guide's steps
    file: p.file !== undefined ? p.file + quadrantIndex : undefined
  }))
}

/**
 * Anti-pattern #3: the ENTIRE dungeon — all 36 rooms across four quadrants,
 * shell and contents, ~3,200 placements — is one flat list, spawned in main()
 * before the player has taken a step.
 */
export const DUNGEON_LAYOUT: Placement[] = QUADRANTS.flatMap((quadrant, index) => [
  ...shellLayout(quadrant, OPENINGS[quadrant.id], index),
  ...replicate(QUADRANT_CONTENT, quadrant, index)
])
