import { Entity, Transform } from '@dcl/sdk/ecs'
import { Vector3, Quaternion } from '@dcl/sdk/math'

/**
 * Each quadrant's ghost patrols its corridor → boss chamber → corridor.
 *
 * Deliberately wasteful (fixed in the code-hygiene commit): the full waypoint
 * route is rebuilt and every vector/quaternion is freshly allocated ON EVERY
 * FRAME, generating steady garbage-collector pressure for work whose inputs
 * never change.
 */
const SPEED = 2 // m/s

export function createGhostSystem(ghostAnchor: Entity) {
  // which quadrant this ghost patrols — derived once from where it spawned
  const spawn = Transform.get(ghostAnchor).position
  const dx = spawn.x >= 64 ? 64 : 0
  const dz = spawn.z >= 64 ? 64 : 0
  let waypointIndex = 0

  return function ghostSystem(dt: number) {
    // rebuilt from scratch each frame — none of this ever changes
    const route = [
      Vector3.create(32 + dx, 1.2, 44 + dz),
      Vector3.create(32 + dx, 1.6, 52 + dz),
      Vector3.create(20 + dx, 2.0, 58 + dz),
      Vector3.create(32 + dx, 2.4, 60 + dz),
      Vector3.create(44 + dx, 2.0, 58 + dz),
      Vector3.create(32 + dx, 1.6, 52 + dz)
    ]

    const transform = Transform.getMutable(ghostAnchor)
    const target = route[waypointIndex % route.length]
    const toTarget = Vector3.subtract(target, transform.position)
    const distance = Vector3.length(toTarget)

    if (distance < 0.25) {
      waypointIndex++
      return
    }

    const step = Vector3.scale(Vector3.normalize(toTarget), Math.min(SPEED * dt, distance))
    transform.position = Vector3.add(transform.position, step)
    transform.rotation = Quaternion.fromLookAt(transform.position, target)
  }
}
