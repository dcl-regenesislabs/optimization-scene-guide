import { engine, Entity, Transform, GltfContainer, ColliderLayer } from '@dcl/sdk/ecs'
import { Placement, RoomId, ROOMS, QUADRANTS, Quadrant } from './types'
import { spawnPlacements } from './spawner'
import { createRoomLight } from './lights'
import { createBossHoard } from './hoard'
import { createGhostSystem } from './ghost'

/**
 * Room registry — the load unit of the dungeon.
 *
 * Everything a room owns (shell tiles, props, light, hoard, ghost patrol
 * system) is spawned through loadRoom() and tracked in one handle, so later
 * steps can hide (visibility culling) or fully unload (streaming) a room by
 * touching only its handle. Doors are NOT room content: they sit on the
 * boundary between two rooms and must exist whenever either side does, so
 * they stay global (doors.ts).
 */

export interface RoomHandle {
  id: RoomId
  /** every entity this room spawned (placements, light, hoard cubes) */
  entities: Entity[]
  /** ceiling tile models (the overhead view modes hide these) */
  ceilings: Entity[]
  /** the ghost patrol system, if this room has a ghost (boss rooms) */
  ghostSystem?: (dt: number) => void
}

const layoutByRoom = new Map<RoomId, Placement[]>()
const loaded = new Map<RoomId, RoomHandle>()

/** Index the flat layout by room once, at scene start. */
export function indexLayout(layout: Placement[]) {
  layoutByRoom.clear()
  for (const p of layout) {
    const list = layoutByRoom.get(p.room)
    if (list) list.push(p)
    else layoutByRoom.set(p.room, [p])
  }
}

export function loadRoom(id: RoomId): RoomHandle {
  const existing = loaded.get(id)
  if (existing) return existing

  const placements = layoutByRoom.get(id) ?? []
  const content = placements.filter((p) => !p.model.startsWith('shell/'))
  const spawned = spawnPlacements(content)

  const shell = engine.addEntity()
  Transform.create(shell, {})
  GltfContainer.create(shell, {
    src: 'assets/Models/merged/' + id.replace('/', '_') + '.glb',
    visibleMeshesCollisionMask: ColliderLayer.CL_PHYSICS,
    invisibleMeshesCollisionMask: ColliderLayer.CL_NONE
  })

  const ceiling = engine.addEntity()
  Transform.create(ceiling, {})
  GltfContainer.create(ceiling, {
    src: 'assets/Models/merged/' + id.replace('/', '_') + '_ceiling.glb',
    visibleMeshesCollisionMask: ColliderLayer.CL_NONE,
    invisibleMeshesCollisionMask: ColliderLayer.CL_NONE
  })

  const entities = [...spawned.entities, shell, ceiling, createRoomLight(id)]
  const ceilings = [...spawned.ceilings, ceiling]

  // boss rooms get their treasure hoard (mosaic + heaps)
  const quadrantId = id.split('/')[0]
  if (id.endsWith('/boss')) {
    const quadrantIndex = QUADRANTS.findIndex((q) => q.id === quadrantId)
    const quadrant: Quadrant = QUADRANTS[quadrantIndex]
    entities.push(...createBossHoard(quadrant, quadrantIndex))
  }

  const handle: RoomHandle = { id, entities, ceilings }

  // the ghost patrols corridor <-> boss chamber; its system is room-scoped
  // so a later step can stop simulating unloaded rooms
  if (spawned.ghostAnchors.length > 0) {
    handle.ghostSystem = createGhostSystem(spawned.ghostAnchors[0])
    engine.addSystem(handle.ghostSystem)
  }

  loaded.set(id, handle)
  return handle
}

export function unloadRoom(handle: RoomHandle) {
  if (handle.ghostSystem) engine.removeSystem(handle.ghostSystem)
  for (const entity of handle.entities) engine.removeEntityWithChildren(entity)
  loaded.delete(handle.id)
}

export function getLoadedRoom(id: RoomId): RoomHandle | undefined {
  return loaded.get(id)
}

export function allRoomIds(): RoomId[] {
  return Object.keys(ROOMS) as RoomId[]
}
