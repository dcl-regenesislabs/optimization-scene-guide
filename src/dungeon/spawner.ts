import { engine, Entity, Transform, GltfContainer, Animator } from '@dcl/sdk/ecs'
import { Vector3, Quaternion } from '@dcl/sdk/math'
import { MODEL_INFO, Placement, modelSrc } from './types'

export interface SpawnedPlacements {
  /** every entity spawned (anchors + models), for teardown */
  entities: Entity[]
  /** ceiling tile model entities (hidden by the top-down view toggle) */
  ceilings: Entity[]
  /** patrolling ghosts' anchors, moved by the ghost systems */
  ghostAnchors: Entity[]
}

/**
 * Anti-pattern #2: every model — decorative bones included — gets FULL
 * collision on both visible and invisible meshes (3 = physics + pointer).
 * The two 100k+-triangle prop sets become physics bodies at full resolution,
 * and models that ship hidden `_collider` helper meshes get those registered
 * a second time.
 */
export function spawnPlacements(placements: Placement[]): SpawnedPlacements {
  const entities: Entity[] = []
  const ceilings: Entity[] = []
  const ghostAnchors: Entity[] = []

  for (const placement of placements) {
    const info = MODEL_INFO[placement.model]

    const anchor = engine.addEntity()
    Transform.create(anchor, {
      position: Vector3.create(placement.position.x, placement.position.y, placement.position.z),
      rotation: Quaternion.fromEulerDegrees(placement.rotationX ?? 0, placement.rotationY ?? 0, 0)
    })

    const model = engine.addEntity()
    Transform.create(model, {
      parent: anchor,
      position: Vector3.create(info.offset.x, info.offset.y, info.offset.z),
      scale: Vector3.create(info.scale, info.scale, info.scale)
    })
    GltfContainer.create(model, {
      src: modelSrc(placement),
      visibleMeshesCollisionMask: 3,
      invisibleMeshesCollisionMask: 3
    })

    if (placement.animClip) {
      Animator.create(model, {
        states: [{ clip: placement.animClip, playing: true, loop: true }]
      })
    }

    if (placement.model === 'creatures/ghost') ghostAnchors.push(anchor)
    // ceiling tiles are floor tiles flipped 180° around X
    if ((placement.rotationX ?? 0) !== 0) ceilings.push(model)
    // anchors only: models are children, removeEntityWithChildren takes care of them
    entities.push(anchor)
  }

  return { entities, ceilings, ghostAnchors }
}
