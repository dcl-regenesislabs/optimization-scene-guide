import { engine, Transform, LightSource } from '@dcl/sdk/ecs'
import { Vector3, Color3 } from '@dcl/sdk/math'
import { ROOMS, RoomId } from './types'

/**
 * One warm point light per room (9 total). Deliberately NOT an anti-pattern:
 * the renderer only keeps the handful of closest lights active, so spamming
 * LightSources would mostly self-heal at render time and would not make an
 * honest before/after lesson. Torch flames carry the rest of the mood via
 * their emissive materials.
 */
export function createRoomLights() {
  for (const roomId of Object.keys(ROOMS) as RoomId[]) {
    const { min, max } = ROOMS[roomId]
    // throne rooms glow an ominous crimson that spills through the grand
    // doorway into the corridor — the "boss ahead" signal
    const isBoss = roomId.endsWith('/boss')
    const light = engine.addEntity()
    Transform.create(light, {
      position: Vector3.create((min.x + max.x) / 2, max.y - 1.2, (min.z + max.z) / 2)
    })
    LightSource.create(light, {
      type: LightSource.Type.Point({}),
      color: isBoss ? Color3.create(1, 0.13, 0.1) : Color3.create(1, 0.55, 0.25),
      intensity: isBoss ? 16000 : 8000,
      range: isBoss ? 24 : 14,
      shadow: false
    })
  }
}
