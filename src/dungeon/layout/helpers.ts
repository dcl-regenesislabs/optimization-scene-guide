import { BasePlacement, BaseRoomId, FLOOR_Y } from '../types'

/**
 * Every animated model loops its ambience clip. A GLB with animation clips and
 * no Animator silently loops clip 0 — for these models that would mean cell
 * doors swinging and graves popping zombie hands forever.
 */
const AMBIENT_CLIP: Record<string, string> = {
  'props/torch': 'Antorcha',
  'props/knight_statue': 'Knight',
  'structure/cell_door': 'idle',
  'props/cage': 'Cage',
  'props/shield': 'shield',
  'props/glow_skull': 'Play',
  'props/crypt_a': 'Trigger',
  'props/crypt_b': 'Trigger',
  'props/crypt_c': 'Trigger',
  'props/french_grave': 'Trigger',
  'props/chest': 'main',
  'props/pirate_chest': 'main',
  'props/armor_pickup': 'spin',
  'props/wall_flag': 'ArmatureAction',
  'fx/brazier_flame': 'BigFlameLoop',
  'creatures/king': 'Throne',
  'creatures/ghost': 'Armature.002|Take 001|BaseLayer',
  'creatures/skeleton': 'thriller_base',
  'creatures/skeleton_hands': 'Idle'
}

// each duplicated-file model cycles through its copies, so every one of the
// duplicated GLBs on disk actually gets downloaded and kept in memory
const fileCounters: Record<string, number> = {}

export function put(
  model: string,
  room: BaseRoomId,
  x: number,
  z: number,
  opts: { y?: number; rot?: number; clip?: string } = {}
): BasePlacement {
  const file = (fileCounters[model] = (fileCounters[model] ?? 0) + 1)
  return {
    model,
    room,
    file,
    position: { x, y: opts.y ?? FLOOR_Y, z },
    rotationY: opts.rot,
    animClip: opts.clip ?? AMBIENT_CLIP[model]
  }
}
