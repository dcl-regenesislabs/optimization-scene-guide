import { Entity, Transform } from '@dcl/sdk/ecs'
import { Vector3, Quaternion } from '@dcl/sdk/math'

/**
 * Each quadrant's ghost patrols its corridor → boss chamber → corridor.
 *
 * Lesson: the route is built once from the quadrant offset, and the per-frame
 * path uses scratch vectors/quaternions plus the allocation-free ToRef math
 * variants. Same motion as the anti-pattern version, without the GC churn.
 */
const SPEED = 2 // m/s

export function createGhostSystem(ghostAnchor: Entity) {
  // which quadrant this ghost patrols — derived once from where it spawned
  const spawn = Transform.get(ghostAnchor).position
  const dx = spawn.x >= 64 ? 64 : 0
  const dz = spawn.z >= 64 ? 64 : 0
  let waypointIndex = 0

  // route built once; never changes for this ghost
  const route = [
    Vector3.create(32 + dx, 1.2, 44 + dz),
    Vector3.create(32 + dx, 1.6, 52 + dz),
    Vector3.create(20 + dx, 2.0, 58 + dz),
    Vector3.create(32 + dx, 2.4, 60 + dz),
    Vector3.create(44 + dx, 2.0, 58 + dz),
    Vector3.create(32 + dx, 1.6, 52 + dz)
  ]

  // reusable scratch objects — ToRef variants write into these instead of allocating
  const toTarget = Vector3.Zero()
  const step = Vector3.Zero()
  const rotation = Quaternion.Identity()

  return function ghostSystem(dt: number) {
    const transform = Transform.getMutable(ghostAnchor)
    const target = route[waypointIndex % route.length]

    Vector3.subtractToRef(target, transform.position, toTarget)
    const distance = Vector3.length(toTarget)

    if (distance < 0.25) {
      waypointIndex++
      return
    }

    Vector3.normalizeToRef(toTarget, toTarget)
    Vector3.scaleToRef(toTarget, Math.min(SPEED * dt, distance), step)
    Vector3.addToRef(transform.position, step, transform.position)

    Quaternion.fromLookAtToRef(transform.position, target, undefined, rotation)
    transform.rotation = rotation
  }
}
