import { engine, Transform, AvatarModifierArea, AvatarModifierType } from '@dcl/sdk/ecs'
import { Vector3 } from '@dcl/sdk/math'

/**
 * Hide avatars scene-wide. The workshop demo recordings must be comparable
 * take to take — and the guest avatar re-rolls on every cold start, adding
 * visual noise (and a random skinned mesh) to numbers we compare.
 */
export function hideAvatars() {
  const area = engine.addEntity()
  Transform.create(area, {
    position: Vector3.create(64, 8, 64),
    scale: Vector3.create(128, 16, 128)
  })
  AvatarModifierArea.create(area, {
    area: Vector3.create(128, 16, 128),
    modifiers: [AvatarModifierType.AMT_HIDE_AVATARS],
    excludeIds: []
  })
}
