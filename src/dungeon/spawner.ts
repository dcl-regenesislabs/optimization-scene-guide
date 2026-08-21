import { engine, Entity, Transform, GltfContainer, Animator, ColliderLayer, MeshCollider } from '@dcl/sdk/ecs'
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

/*
 * Primitive colliders: NO content model registers its GLB meshes as physics
 * bodies — a 119k-triangle tomb set or a knight statue as a full-res physics
 * mesh is pure waste. Every blocking prop gets ONE box primitive sized from
 * MODEL_INFO (real measured bounds), as a child of the anchor so it inherits
 * the placement rotation. Small, floating or purely decorative models get
 * nothing. The merged room shells keep their mesh collider (one body per
 * room, and doorway holes must stay walkable) — see rooms.ts.
 */
const NO_COLLISION = new Set([
  'props/torch', // wall-mounted, above head height
  'props/sword', // floor litter
  'props/shield',
  'props/bones_skull',
  'props/glow_skull',
  'props/wall_flag',
  'furniture/carpet',
  'fx/brazier_flame', // fire
  'creatures/ghost', // floats through the corridor; no gameplay interaction
  'props/armor_pickup', // spinning pickup showcase — decorative
  'creatures/skeleton_hands', // floor FX in the prison
  'creatures/skeleton' // inside a cage, unreachable
])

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
      visibleMeshesCollisionMask: ColliderLayer.CL_NONE,
      invisibleMeshesCollisionMask: ColliderLayer.CL_NONE
    })

    // one box primitive per blocking prop, sized from measured bounds.
    // Tiny models (scaled-down ornaments like the library globe) get nothing —
    // nobody can meaningfully collide with a sub-0.75 m prop
    const size = info.size
    if (!NO_COLLISION.has(placement.model) && Math.max(size.x, size.y, size.z) >= 0.75) {
      const box = engine.addEntity()
      Transform.create(box, {
        parent: anchor,
        position: Vector3.create(0, size.y / 2, 0),
        scale: Vector3.create(size.x, size.y, size.z)
      })
      MeshCollider.setBox(box, ColliderLayer.CL_PHYSICS)
      entities.push(box)
    }
    // (globe & co: falls through — no collider)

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
