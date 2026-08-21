import { engine, Entity, Transform, GltfContainer, ColliderLayer, VisibilityComponent } from '@dcl/sdk/ecs'
import { Placement, RoomId, ROOMS, QUADRANTS, Quadrant } from './types'
import { spawnPlacements } from './spawner'
import { createRoomLight } from './lights'
import { createBossHoard } from './hoard'
import { createGhostSystem } from './ghost'
import { usesBoomCamera } from './view-mode'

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
  /** every entity this room spawned (placements, shell, ceiling, hoard, light) */
  entities: Entity[]
  /** renderable entities only (everything except the light) */
  renderables: Entity[]
  /** ceiling tile models (the overhead view modes hide these) */
  ceilings: Entity[]
  /** the ghost patrol system, if this room has a ghost (boss rooms) */
  ghostSystem?: (dt: number) => void
  /** current culling visibility; the view-mode ceiling toggle is layered on top */
  visible: boolean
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
    // collision lives ONLY on the GLB's `_collider` node: one precalculated
    // trimesh per room (floor slab + run-merged wall boxes + doorway jambs),
    // instead of one trimesh body per tile instance (~46 per room)
    visibleMeshesCollisionMask: ColliderLayer.CL_NONE,
    invisibleMeshesCollisionMask: ColliderLayer.CL_PHYSICS
  })

  const ceiling = engine.addEntity()
  Transform.create(ceiling, {})
  GltfContainer.create(ceiling, {
    src: 'assets/Models/merged/' + id.replace('/', '_') + '_ceiling.glb',
    visibleMeshesCollisionMask: ColliderLayer.CL_NONE,
    invisibleMeshesCollisionMask: ColliderLayer.CL_NONE
  })

  const light = createRoomLight(id)

  const renderables: Entity[] = [...spawned.entities, shell, ceiling]
  const entities: Entity[] = [...renderables, light]

  // boss rooms get their treasure hoard (mosaic + heaps)
  if (id.endsWith('/boss')) {
    const quadrantId = id.split('/')[0] as Quadrant['id']
    const quadrantIndex = QUADRANTS.findIndex((q) => q.id === quadrantId)
    const quadrant: Quadrant = QUADRANTS[quadrantIndex]
    const hoard = createBossHoard(quadrant, quadrantIndex)
    renderables.push(...hoard)
    entities.push(...hoard)
  }

  const handle: RoomHandle = { id, entities, renderables, ceilings: [...spawned.ceilings, ceiling], visible: true }

  // the ghost patrols corridor <-> boss chamber; its system is room-scoped
  // so a later step can stop simulating unloaded rooms
  if (spawned.ghostAnchors.length > 0) {
    handle.ghostSystem = createGhostSystem(spawned.ghostAnchors[0])
    engine.addSystem(handle.ghostSystem)
  }

  loaded.set(id, handle)
  // ceilings of a freshly (re)loaded room must respect an active boom camera
  applyRoomVisibility(handle)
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

export function getLoadedRooms(): RoomHandle[] {
  return Array.from(loaded.values())
}

export function allRoomIds(): RoomId[] {
  return Object.keys(ROOMS) as RoomId[]
}

export function setRoomVisible(handle: RoomHandle, visible: boolean) {
  if (handle.visible === visible) return
  handle.visible = visible
  applyRoomVisibility(handle)
}

/** Apply the combined room-visible + boom-camera ceiling rule. */
export function applyRoomVisibility(handle: RoomHandle) {
  const showCeilings = handle.visible && !usesBoomCamera()
  const ceilingSet = new Set(handle.ceilings)
  for (const entity of handle.renderables) {
    const shouldShow = ceilingSet.has(entity) ? showCeilings : handle.visible
    if (shouldShow) {
      if (VisibilityComponent.has(entity)) VisibilityComponent.deleteFrom(entity)
    } else {
      VisibilityComponent.createOrReplace(entity, { visible: false })
    }
  }
}
