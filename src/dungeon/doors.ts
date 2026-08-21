import { engine, Entity, Transform, GltfContainer, ColliderLayer } from '@dcl/sdk/ecs'
import { Vector3, Quaternion } from '@dcl/sdk/math'
import { Placement, modelSrc } from './types'

/**
 * Automatic doors: every ground-level doorway gets the KayKit door leaf
 * (extracted from wall_doorway with its hinge at the origin) that swings open
 * when the player walks up and shuts again once they move away.
 *
 * Hinge placement: KayKit bakes the leaf at local (-0.82, 0, 0) of the
 * doorway piece, BUT the explorer yaw-flips GLB content 180° on import, so
 * the extracted leaf extends toward world -X. The hinge therefore goes at
 * +0.82 (the mirrored jamb) for the closed leaf to cover the opening;
 * opening is just a rotation of the hinge entity.
 */

const HINGE_OFFSET_X = 0.82
const OPEN_ANGLE = 105 // degrees
const OPEN_DIST = 3.5 // player closer than this -> open
const CLOSE_DIST = 4.5 // player farther than this -> close (hysteresis)
const SWING_SPEED = 260 // deg/s

interface AutoDoor {
  hinge: Entity
  /** doorway center, for the player distance check */
  center: Vector3
  /** world-space normal of the wall plane (xz), to tell which side the player is on */
  normal: { x: number; z: number }
  baseYDeg: number
  open: boolean
  /** +1 or -1: chosen when the door starts opening, so it swings AWAY from the player */
  swingDir: number
  angle: number
}

const doors: AutoDoor[] = []

export function createAutoDoors(layout: Placement[]) {
  const doorways = layout.filter((p) => p.model === 'shell/doorway_open' && p.position.y === 0)
  doorways.forEach((p, index) => {
    const baseYDeg = p.rotationY ?? 0
    const rotation = Quaternion.fromEulerDegrees(0, baseYDeg, 0)
    const center = Vector3.create(p.position.x, p.position.y, p.position.z)

    const hinge = engine.addEntity()
    Transform.create(hinge, {
      position: Vector3.add(center, Vector3.rotate(Vector3.create(HINGE_OFFSET_X, 0, 0), rotation)),
      rotation
    })
    GltfContainer.create(hinge, {
      src: modelSrc({ model: 'shell/door', file: index + 1 } as Placement),
      // physics only: the leaf must block when closed; it opens by proximity,
      // not clicks, so pointer collision would be pure cost
      visibleMeshesCollisionMask: ColliderLayer.CL_PHYSICS,
      invisibleMeshesCollisionMask: ColliderLayer.CL_NONE
    })

    const normal = Vector3.rotate(Vector3.create(0, 0, 1), rotation)
    doors.push({ hinge, center, normal: { x: normal.x, z: normal.z }, baseYDeg, open: false, swingDir: 1, angle: 0 })
  })
}

/** Swings every door toward open/closed based on player distance, per frame. */
export function doorSystem(dt: number) {
  const player = Transform.getOrNull(engine.PlayerEntity)
  if (!player) return

  for (const door of doors) {
    const dist = Vector3.distance(player.position, door.center)
    const wasOpen = door.open
    door.open = dist < (door.open ? CLOSE_DIST : OPEN_DIST)

    // pick the swing side the moment the door starts opening: away from
    // whichever side of the wall the player approaches from (positive yaw
    // swings the leaf toward the wall's +normal side)
    if (door.open && !wasOpen) {
      const side =
        (player.position.x - door.center.x) * door.normal.x + (player.position.z - door.center.z) * door.normal.z
      door.swingDir = side > 0 ? -1 : 1
    }

    const target = door.open ? door.swingDir * OPEN_ANGLE : 0
    if (door.angle === target) continue

    const step = SWING_SPEED * dt
    door.angle = door.angle < target ? Math.min(target, door.angle + step) : Math.max(target, door.angle - step)
    Transform.getMutable(door.hinge).rotation = Quaternion.fromEulerDegrees(0, door.baseYDeg + door.angle, 0)
  }
}
