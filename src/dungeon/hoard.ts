import { engine, Entity, Transform, MeshRenderer, Material } from '@dcl/sdk/ecs'
import { Vector3, Quaternion, Color3, Color4 } from '@dcl/sdk/math'
import { Quadrant, FLOOR_Y } from './types'

/**
 * Anti-pattern #6 — material spam.
 *
 * Every throne room gets a glowing trophy mosaic on the wall behind the throne
 * and two treasure heaps beside the dais, built from plain cubes — and EVERY
 * cube authors its own PBR material (unique albedo + metallic + roughness +
 * emissive), so no two entities can ever share render state: 156 cubes per
 * throne room × 4 wings = 624 unique materials from one decorative feature.
 * The 64-parcel guideline is ~120 materials for the WHOLE scene; a shared
 * palette of ~6 materials would look identical.
 *
 * In the spirit of anti-pattern #2, each cube also gets a physics + pointer
 * collider it has no use for (the mosaic tiles float 3+ m overhead).
 */

// mosaic: a COLS×ROWS grid of flat glowing tiles on the back wall, above the
// rear doorway's opening and clear of the wall flags at local x 20 / 44
const MOSAIC_COLS = 24
const MOSAIC_ROWS = 4
const MOSAIC_ORIGIN_X = 21.6
const MOSAIC_BASE_Y = 3.4
const MOSAIC_STEP = 0.9
const MOSAIC_Z = 63.3

// heaps: stepped piles of loot cubes in the rear corners, between each corner
// statue and pillar
const HEAP_LAYERS = [4, 3, 2, 1]
const HEAP_CENTERS_X = [12.8, 51.2]
const HEAP_CENTER_Z = 61
const HEAP_SPACING = 0.72

/** deterministic PRNG (mulberry32) so every reload builds the same hoard */
function makeRandom(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hsv(h: number, s: number, v: number): { r: number; g: number; b: number } {
  const i = Math.floor(h * 6)
  const f = h * 6 - i
  const p = v * (1 - s)
  const q = v * (1 - f * s)
  const t = v * (1 - (1 - f) * s)
  switch (((i % 6) + 6) % 6) {
    case 0:
      return { r: v, g: t, b: p }
    case 1:
      return { r: q, g: v, b: p }
    case 2:
      return { r: p, g: v, b: t }
    case 3:
      return { r: p, g: q, b: v }
    case 4:
      return { r: t, g: p, b: v }
    default:
      return { r: v, g: p, b: q }
  }
}

interface CubeMaterial {
  albedoColor: Color4
  emissiveColor?: Color3
  emissiveIntensity?: number
  metallic: number
  roughness: number
}

function cube(position: Vector3, scale: Vector3, rotationY: number, material: CubeMaterial): Entity {
  const e = engine.addEntity()
  Transform.create(e, { position, scale, rotation: Quaternion.fromEulerDegrees(0, rotationY, 0) })
  MeshRenderer.setBox(e)
  // no MeshCollider: the mosaic floats 3+ m overhead and the heaps are pure
  // decoration — 624 physics + pointer bodies nobody can ever touch
  Material.setPbrMaterial(e, material)
  return e
}

/** One throne room's hoard (mosaic + heaps). Returns the spawned entities. */
export function createBossHoard(q: Quadrant, quadrantIndex: number): Entity[] {
  const entities: Entity[] = []
  const rand = makeRandom(quadrantIndex + 1)

  // trophy mosaic — stained-glass wall of tiles, every tile its own material
  for (let row = 0; row < MOSAIC_ROWS; row++) {
    for (let col = 0; col < MOSAIC_COLS; col++) {
      const hue = (col / MOSAIC_COLS + row * 0.13 + rand() * 0.06) % 1
      const c = hsv(hue, 0.7 + rand() * 0.25, 0.9)
      entities.push(
        cube(
          Vector3.create(q.dx + MOSAIC_ORIGIN_X + col * MOSAIC_STEP, MOSAIC_BASE_Y + row * MOSAIC_STEP, q.dz + MOSAIC_Z),
          Vector3.create(0.85, 0.85, 0.2),
          0,
          {
            albedoColor: Color4.create(c.r, c.g, c.b, 1),
            emissiveColor: Color3.create(c.r, c.g, c.b),
            emissiveIntensity: 1.5 + rand() * 2.5,
            metallic: rand() * 0.5,
            roughness: 0.2 + rand() * 0.5
          }
        )
      )
    }
  }

  // treasure heaps — mostly gold, the odd glowing gem, every cube its own material
  for (const heapX of HEAP_CENTERS_X) {
    HEAP_LAYERS.forEach((count, layer) => {
      const layerY = FLOOR_Y + 0.35 + layer * 0.55
      for (let ix = 0; ix < count; ix++) {
        for (let iz = 0; iz < count; iz++) {
          const gem = rand() < 0.12
          const c = gem ? hsv(rand(), 0.9, 1) : hsv(0.09 + rand() * 0.05, 0.75 + rand() * 0.2, 0.75 + rand() * 0.25)
          const size = 0.55 + rand() * 0.25
          entities.push(
            cube(
              Vector3.create(
                q.dx + heapX + (ix - (count - 1) / 2) * HEAP_SPACING + (rand() - 0.5) * 0.16,
                layerY,
                q.dz + HEAP_CENTER_Z + (iz - (count - 1) / 2) * HEAP_SPACING + (rand() - 0.5) * 0.16
              ),
              Vector3.create(size, size, size),
              rand() * 90,
              {
                albedoColor: Color4.create(c.r, c.g, c.b, 1),
                emissiveColor: gem ? Color3.create(c.r, c.g, c.b) : undefined,
                emissiveIntensity: gem ? 1.5 + rand() * 1.5 : undefined,
                metallic: gem ? 0.4 : 1,
                roughness: gem ? 0.1 : 0.05 + rand() * 0.3
              }
            )
          )
        }
      }
    })
  }
  return entities
}
