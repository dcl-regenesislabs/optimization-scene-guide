import { engine, Transform } from '@dcl/sdk/ecs'
import { RoomId, ROOMS } from './types'
import { visibleFrom } from './room-graph'
import { allRoomIds, getLoadedRoom, setRoomVisible } from './rooms'

const INTERVAL = 0.25
let accumulator = 0
let previousRoom: RoomId | null = null
let previousVisible = new Set<RoomId>()

export function cullingSystem(dt: number) {
  accumulator += dt
  if (accumulator < INTERVAL) return
  accumulator = 0

  const player = Transform.getOrNull(engine.PlayerEntity)
  if (!player) return

  let current: RoomId | null = null
  for (const id of allRoomIds()) {
    const box = ROOMS[id]
    if (
      player.position.x >= box.min.x &&
      player.position.x <= box.max.x &&
      player.position.y >= box.min.y &&
      player.position.y <= box.max.y &&
      player.position.z >= box.min.z &&
      player.position.z <= box.max.z
    ) {
      current = id
      break
    }
  }

  if (!current) return
  if (current === previousRoom) return

  previousRoom = current
  const visible = visibleFrom(current)

  for (const id of previousVisible) {
    if (!visible.has(id)) {
      const handle = getLoadedRoom(id)
      if (handle) {
        console.log(`[culling] hide ${id}`)
        setRoomVisible(handle, false)
      }
    }
  }

  for (const id of visible) {
    if (!previousVisible.has(id)) {
      const handle = getLoadedRoom(id)
      if (handle) {
        console.log(`[culling] show ${id}`)
        setRoomVisible(handle, true)
      }
    }
  }

  previousVisible = visible
}
