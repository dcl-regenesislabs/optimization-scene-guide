import { engine, Transform, GltfContainer } from '@dcl/sdk/ecs'

/**
 * "Ambient debug scan" — lesson: throttle work that doesn't need per-frame
 * precision, and do distance checks with raw component math instead of
 * allocating temporary vectors.
 *
 * Runs every 0.5 s, walks every dungeon entity with Transform + GltfContainer,
 * counts how many are within 12 m of the player using squared distance, and
 * exports the result as `nearbyEntityCount`. A later step removes the scan.
 */
export let nearbyEntityCount = 0

const SCAN_INTERVAL = 0.5
let accumulator = 0

export function ambientSystem(dt: number) {
  accumulator += dt
  if (accumulator < SCAN_INTERVAL) return
  accumulator = 0

  const playerTransform = Transform.getOrNull(engine.PlayerEntity)
  if (!playerTransform) return

  const px = playerTransform.position.x
  const py = playerTransform.position.y
  const pz = playerTransform.position.z
  const rangeSq = 12 * 12

  let count = 0
  for (const [entity] of engine.getEntitiesWith(Transform, GltfContainer)) {
    const position = Transform.get(entity).position
    const dx = position.x - px
    const dy = position.y - py
    const dz = position.z - pz
    if (dx * dx + dy * dy + dz * dz < rangeSq) count++
  }
  nearbyEntityCount = count
}
