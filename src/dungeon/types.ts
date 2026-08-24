/**
 * Shared types and model metadata for the dungeon.
 *
 * MODEL_INFO is derived from assets-src/calibration.json (real measured
 * bounding boxes) — many source models ship with baked node scales or pivots
 * dozens of meters away from the mesh, so every placement goes through a
 * per-model uniform `scale` and pivot-correcting `offset`. With the offset
 * applied as a child transform, a Placement `position` always means "this
 * point on the floor" regardless of how broken the source pivot is.
 */

/** Room layout of one 64x64 m dungeon quadrant. */
export type BaseRoomId =
  | 'entrance'
  | 'guardRoom'
  | 'prison'
  | 'corridor'
  | 'library'
  | 'armory'
  | 'crypt'
  | 'vault'
  | 'boss'

/**
 * The 128x128 m scene is four copies of the 9-room dungeon, one per quadrant,
 * connected by doorways cut through the shared outer walls.
 */
export type QuadrantId = 'sw' | 'se' | 'nw' | 'ne'

export type RoomId = `${QuadrantId}/${BaseRoomId}`

export interface Vec3 {
  x: number
  y: number
  z: number
}

export interface Quadrant {
  id: QuadrantId
  dx: number
  dz: number
}

export const QUADRANTS: Quadrant[] = [
  { id: 'sw', dx: 0, dz: 0 },
  { id: 'se', dx: 64, dz: 0 },
  { id: 'nw', dx: 0, dz: 64 },
  { id: 'ne', dx: 64, dz: 64 }
]

export interface Placement {
  /** model key into MODEL_INFO, e.g. 'props/torch' */
  model: string
  /** which duplicated file to use (torch_07.glb etc.); omit for single-file models */
  file?: number
  /** where the model's floor point lands, world meters */
  position: Vec3
  /** degrees around Y */
  rotationY?: number
  /** degrees around X (used to flip floor tiles into ceilings) */
  rotationX?: number
  /** the room this placement belongs to — the load unit of later commits */
  room: RoomId
  /** animation clip to loop via Animator (a clip-bearing GLB without an Animator silently loops clip 0) */
  animClip?: string
}

/** A placement authored in quadrant-local coordinates, before replication. */
export type BasePlacement = Omit<Placement, 'room'> & { room: BaseRoomId }

/** Interior AABBs of one quadrant's rooms, in quadrant-local meters. */
export const BASE_ROOMS: Record<BaseRoomId, { min: Vec3; max: Vec3 }> = {
  guardRoom: { min: { x: 0, y: 0, z: 0 }, max: { x: 16, y: 4, z: 16 } },
  entrance: { min: { x: 16, y: 0, z: 0 }, max: { x: 44, y: 4, z: 16 } },
  prison: { min: { x: 44, y: 0, z: 0 }, max: { x: 64, y: 4, z: 16 } },
  library: { min: { x: 0, y: 0, z: 16 }, max: { x: 28, y: 4, z: 32 } },
  corridor: { min: { x: 28, y: 0, z: 16 }, max: { x: 36, y: 4, z: 48 } },
  armory: { min: { x: 36, y: 0, z: 16 }, max: { x: 64, y: 4, z: 32 } },
  vault: { min: { x: 0, y: 0, z: 32 }, max: { x: 28, y: 4, z: 48 } },
  crypt: { min: { x: 36, y: 0, z: 32 }, max: { x: 64, y: 4, z: 48 } },
  boss: { min: { x: 8, y: 0, z: 48 }, max: { x: 56, y: 8, z: 64 } }
}

/** Interior AABBs of all 36 rooms, world meters. */
export const ROOMS: Record<RoomId, { min: Vec3; max: Vec3 }> = (() => {
  const rooms = {} as Record<RoomId, { min: Vec3; max: Vec3 }>
  for (const q of QUADRANTS) {
    for (const id of Object.keys(BASE_ROOMS) as BaseRoomId[]) {
      const box = BASE_ROOMS[id]
      rooms[`${q.id}/${id}`] = {
        min: { x: box.min.x + q.dx, y: box.min.y, z: box.min.z + q.dz },
        max: { x: box.max.x + q.dx, y: box.max.y, z: box.max.z + q.dz }
      }
    }
  }
  return rooms
})()

/** Top surface of the KayKit floor tiles. */
export const FLOOR_Y = 0.1

export interface ModelInfo {
  scale: number
  offset: Vec3
  /** world-space size after scaling, for reference while authoring layouts */
  size: Vec3
  /** file naming: >0 means `<key>_01.glb` (legacy duplicated-set count), 0 = `<key>.glb` */
  files: number
}

export const MODEL_INFO: Record<string, ModelInfo> = {
  'shell/floor_stone': { scale: 1, offset: { x: 0, y: 0, z: 0 }, size: { x: 4, y: 0.15, z: 4 }, files: 12 },
  'shell/floor_wood': { scale: 1, offset: { x: 0, y: 0, z: 0 }, size: { x: 4, y: 0.15, z: 4 }, files: 4 },
  'shell/wall': { scale: 1, offset: { x: 0, y: 0, z: 0 }, size: { x: 4, y: 4, z: 1 }, files: 12 },
  'shell/doorway_open': { scale: 1, offset: { x: 0, y: 0, z: 0 }, size: { x: 4, y: 4, z: 1 }, files: 2 },
  'shell/arch': { scale: 1, offset: { x: 0, y: 0, z: 0 }, size: { x: 4, y: 4, z: 1 }, files: 1 },
  // door leaf cut out of wall_doorway; pivot is the hinge (see doors.ts)
  'shell/door': { scale: 1, offset: { x: 0, y: 0, z: 0 }, size: { x: 2, y: 2.75, z: 0.77 }, files: 6 },
  'structure/cell_door': { scale: 1, offset: { x: -66.889, y: -4.2, z: 58.916 }, size: { x: 0.08, y: 2.13, z: 1.16 }, files: 4 },
  'structure/library_door': { scale: 1, offset: { x: -1.174, y: 0, z: -0.239 }, size: { x: 2.35, y: 4.03, z: 0.73 }, files: 0 },
  'structure/pillar': { scale: 1.5, offset: { x: 0, y: 0.053, z: 0 }, size: { x: 2.94, y: 3.92, z: 2.3 }, files: 6 },
  'props/tombs': { scale: 0.2, offset: { x: 12.869, y: 0.036, z: -7.85 }, size: { x: 15.26, y: 0.82, z: 14.88 }, files: 0 },
  'furniture/study_desk': { scale: 0.4, offset: { x: 0, y: 0.008, z: 0 }, size: { x: 6.4, y: 3.7, z: 6.4 }, files: 2 },
  'props/dungeon_clutter': { scale: 0.12, offset: { x: 2.071, y: -1.512, z: 0.965 }, size: { x: 13.29, y: 2.61, z: 14.4 }, files: 0 },
  'furniture/tavern_tables': { scale: 0.35, offset: { x: 2.8, y: 0, z: -2.8 }, size: { x: 4.9, y: 0.44, z: 4.9 }, files: 0 },
  'furniture/fireplace': { scale: 1, offset: { x: 0, y: 0.167, z: 0 }, size: { x: 1.58, y: 2.31, z: 1.72 }, files: 2 },
  'furniture/bookshelf': { scale: 0.28, offset: { x: -0.012, y: -0.009, z: 0.021 }, size: { x: 1.17, y: 2.87, z: 0.67 }, files: 10 },
  'furniture/chair': { scale: 0.7, offset: { x: -0.009, y: 0.016, z: 0.004 }, size: { x: 1.39, y: 1.69, z: 1.02 }, files: 4 },
  'furniture/globe': { scale: 1, offset: { x: 0.003, y: 0.503, z: 0.003 }, size: { x: 0.95, y: 1, z: 0.98 }, files: 0 },
  'furniture/weapon_rack': { scale: 1, offset: { x: 0, y: 1.877, z: -0.014 }, size: { x: 1.5, y: 2.45, z: 0.12 }, files: 4 },
  'furniture/carpet': { scale: 0.8, offset: { x: 0, y: 0.013, z: 0 }, size: { x: 4.56, y: 0.03, z: 3.05 }, files: 3 },
  'props/torch': { scale: 1, offset: { x: -0.002, y: 0, z: 0 }, size: { x: 0.17, y: 1.97, z: 0.17 }, files: 18 },
  'props/statue': { scale: 0.8, offset: { x: 0.001, y: 0.002, z: -0.594 }, size: { x: 0.98, y: 2.75, z: 2.19 }, files: 8 },
  'props/knight_statue': { scale: 1, offset: { x: 64.462, y: -0.168, z: -75.88 }, size: { x: 1.06, y: 2.69, z: 0.74 }, files: 4 },
  'props/barrel': { scale: 1, offset: { x: 0, y: 0.03, z: -0.03 }, size: { x: 2.38, y: 1.26, z: 1.06 }, files: 8 },
  'props/crate': { scale: 1, offset: { x: 0, y: 0.5, z: 0 }, size: { x: 1, y: 1, z: 1 }, files: 10 },
  'props/crate_long': { scale: 1, offset: { x: -0.011, y: 0.005, z: 0 }, size: { x: 1.99, y: 0.49, z: 0.76 }, files: 4 },
  'props/sword': { scale: 1, offset: { x: 0, y: 0.018, z: -0.227 }, size: { x: 0.29, y: 0.04, z: 1.42 }, files: 10 },
  'props/shield': { scale: 1, offset: { x: 0, y: 0.007, z: 0 }, size: { x: 1, y: 0.17, z: 1 }, files: 6 },
  'props/cage': { scale: 0.28, offset: { x: 0, y: -0.541, z: 0 }, size: { x: 1.47, y: 2.44, z: 1.47 }, files: 3 },
  'props/bones_skull': { scale: 1, offset: { x: 0, y: -0.001, z: 0.015 }, size: { x: 0.46, y: 0.45, z: 0.59 }, files: 8 },
  'props/glow_skull': { scale: 0.6, offset: { x: -0.029, y: -0.005, z: -0.015 }, size: { x: 1.16, y: 0.88, z: 0.78 }, files: 2 },
  'props/crypt_a': { scale: 1, offset: { x: 0.099, y: -0.095, z: 0.005 }, size: { x: 1.84, y: 1.33, z: 2.95 }, files: 0 },
  'props/crypt_b': { scale: 1, offset: { x: -0.063, y: 0.131, z: -0.531 }, size: { x: 1.78, y: 2.43, z: 2.34 }, files: 0 },
  'props/crypt_c': { scale: 1, offset: { x: -0.002, y: -0.068, z: -0.046 }, size: { x: 1.65, y: 1.72, z: 3.3 }, files: 0 },
  'props/french_grave': { scale: 1, offset: { x: 0.076, y: -0.095, z: 0 }, size: { x: 1.89, y: 1.33, z: 3 }, files: 0 },
  'props/chest': { scale: 1, offset: { x: 0, y: 0, z: 0 }, size: { x: 0.93, y: 0.89, z: 1.33 }, files: 4 },
  'props/pirate_chest': { scale: 1, offset: { x: 0, y: 0.001, z: -0.012 }, size: { x: 1.47, y: 0.66, z: 0.68 }, files: 0 },
  'props/anvil': { scale: 1, offset: { x: -0.068, y: -0.001, z: 0 }, size: { x: 1.13, y: 1.1, z: 0.71 }, files: 0 },
  'props/armor_pickup': { scale: 1, offset: { x: 0, y: 0, z: -0.055 }, size: { x: 1.24, y: 1.32, z: 0.97 }, files: 0 },
  'props/wall_flag': { scale: 0.6, offset: { x: 0, y: 2.404, z: 0 }, size: { x: 1.2, y: 2.4, z: 0 }, files: 2 },
  'fx/brazier_flame': { scale: 1, offset: { x: -0.001, y: -1.067, z: 0.304 }, size: { x: 1.09, y: 1.99, z: 1.09 }, files: 4 },
  'creatures/king': { scale: 1, offset: { x: 0, y: 0.001, z: 0.045 }, size: { x: 1.38, y: 2.15, z: 0.93 }, files: 0 },
  'creatures/ghost': { scale: 1, offset: { x: 0, y: -0.542, z: -0.1 }, size: { x: 2.85, y: 2.71, z: 1.26 }, files: 0 },
  'creatures/skeleton_hands': { scale: 0.02, offset: { x: -0.095, y: -7.46, z: 0.175 }, size: { x: 4.37, y: 1.88, z: 1.06 }, files: 0 },
  // skinned mesh: rest-pose bounds are collapsed, the armature animation gives it its real ~1.8 m size
  'creatures/skeleton': { scale: 1, offset: { x: 0, y: 0, z: 0 }, size: { x: 1.8, y: 1.9, z: 0.4 }, files: 0 }
}

/**
 * Resolve a Placement to its GLB path on disk.
 * Since the dedup step there is exactly ONE file per model (`_01` for the
 * formerly-duplicated sets); the engine caches per src path, so every
 * placement of a model now shares one download, decode and GPU upload.
 */
export function modelSrc(p: Placement): string {
  const info = MODEL_INFO[p.model]
  if (info.files === 0) return `assets/Models/${p.model}.glb`
  return `assets/Models/${p.model}_01.glb`
}
