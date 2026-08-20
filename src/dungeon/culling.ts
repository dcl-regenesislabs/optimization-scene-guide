import { engine, Transform } from '@dcl/sdk/ecs'
import { RoomId, ROOMS } from './types'
import { visibleFrom } from './room-graph'
import { allRoomIds, getLoadedRoom, getLoadedRooms, loadRoom, setRoomVisible, unloadRoom } from './rooms'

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

  // Load every room coming into view, unload islands left behind.
  for (const id of visible) {
    if (!getLoadedRoom(id)) {
      console.log(`[streaming] load ${id}`)
      loadRoom(id)
    }
  }

  for (const handle of getLoadedRooms()) {
    if (!visible.has(handle.id)) {
      // The player always stands in the current room, which is in visible.
      if (handle.id === current) continue
      console.log(`[streaming] unload ${handle.id}`)
      unloadRoom(handle)
    }
  }

  // Honesty pass: keep the VisibilityComponent state aligned with the loaded set.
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

  // Leak check: count resident rooms and the entities they own.
  const loadedRooms = getLoadedRooms()
  const entityCount = loadedRooms.reduce((sum, h) => sum + h.entities.length, 0)
  console.log(`[streaming] room ${current}: ${loadedRooms.length} loaded, ${entityCount} entities`)

  previousVisible = visible
}
