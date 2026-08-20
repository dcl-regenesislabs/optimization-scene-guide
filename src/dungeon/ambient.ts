import { engine, Transform, GltfContainer } from '@dcl/sdk/ecs'
import { Vector3 } from '@dcl/sdk/math'

/**
 * "Ambient debug scan" — deliberately wasteful (fixed in the code-hygiene
 * commit, then refactored into the room-culling system):
 *
 *  - runs EVERY frame with no throttling,
 *  - walks every dungeon entity and computes its distance to the player,
 *  - allocates fresh vectors on each iteration,
 *  - and the result is never used for anything.
 */
export let nearbyEntityCount = 0

export function ambientSystem() {
  const playerTransform = Transform.getOrNull(engine.PlayerEntity)
  if (!playerTransform) return

  let count = 0
  for (const [entity] of engine.getEntitiesWith(Transform, GltfContainer)) {
    const position = Transform.get(entity).position
    const playerPosition = Vector3.create(
      playerTransform.position.x,
      playerTransform.position.y,
      playerTransform.position.z
    )
    if (Vector3.distance(playerPosition, position) < 12) count++
  }
  nearbyEntityCount = count
}
