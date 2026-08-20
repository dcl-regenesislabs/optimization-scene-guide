import { engine, Entity, Transform, MeshRenderer, Material } from '@dcl/sdk/ecs'
import { Vector3, Quaternion, Color3, Color4 } from '@dcl/sdk/math'
import { Quadrant, FLOOR_Y } from './types'

/**
 * Material palette — the fix for anti-pattern #6 (material spam).
 *
 * Was: every cube authored its own PBR material (unique albedo/metallic/
 * roughness/emissive) — 624 unique materials scene-wide from one decorative
 * feature, so no two entities could share render state.
 *
 * Now: every cube picks from a module-level palette of 13 shared materials
 * (8 mosaic bands + gold + 4 gems). SDK7 has no vertex-color API for
 * primitives, so palette-sharing is the way to recolor one mesh. The look
 * is the same rainbow mosaic + gold heaps; the material count collapses.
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

// 8 rainbow bands for the mosaic, gold for the heaps, 4 glowing gems.
// Module-level on purpose: one instance per material for the WHOLE scene.
const MOSAIC_PALETTE: CubeMaterial[] = Array.from({ length: 8 }, (_, i) => {
  const c = hsv(i / 8, 0.85, 0.9)
  return {
    albedoColor: Color4.create(c.r, c.g, c.b, 1),
    emissiveColor: Color3.create(c.r, c.g, c.b),
    emissiveIntensity: 2,
    metallic: 0.2,
    roughness: 0.4
  }
})

const GEM_PALETTE: CubeMaterial[] = [0, 0.33, 0.6, 0.8].map((hue) => {
  const c = hsv(hue, 0.9, 1)
  return {
    albedoColor: Color4.create(c.r, c.g, c.b, 1),
    emissiveColor: Color3.create(c.r, c.g, c.b),
    emissiveIntensity: 2,
    metallic: 0.4,
    roughness: 0.1
  }
})

const gold = hsv(0.11, 0.85, 0.9)
const GOLD: CubeMaterial = { albedoColor: Color4.create(gold.r, gold.g, gold.b, 1), metallic: 1, roughness: 0.2 }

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
      entities.push(
        cube(
          Vector3.create(q.dx + MOSAIC_ORIGIN_X + col * MOSAIC_STEP, MOSAIC_BASE_Y + row * MOSAIC_STEP, q.dz + MOSAIC_Z),
          Vector3.create(0.85, 0.85, 0.2),
          0,
          MOSAIC_PALETTE[Math.floor(hue * MOSAIC_PALETTE.length) % MOSAIC_PALETTE.length]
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
              gem ? GEM_PALETTE[Math.floor(rand() * GEM_PALETTE.length)] : GOLD
            )
          )
        }
      }
    })
  }
  return entities
}
