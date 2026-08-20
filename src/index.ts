import { engine, Entity } from '@dcl/sdk/ecs'

import { DUNGEON_LAYOUT } from './dungeon/layout'
import { indexLayout, loadRoom, allRoomIds } from './dungeon/rooms'
import { ambientSystem } from './dungeon/ambient'
import { createAutoDoors, doorSystem } from './dungeon/doors'
import { initViewMode, boomFollowSystem } from './dungeon/view-mode'
import { setupUi } from './ui'

export function main() {
  // Step 0 — the deliberately-unoptimized dungeon.
  // Every room loads HERE, at scene start, no matter where the player is
  // (anti-pattern #3). The room-scoped loaders just organize the spawn;
  // later steps drive *when* each room loads.
  indexLayout(DUNGEON_LAYOUT)

  const ceilings: Entity[] = []
  for (const roomId of allRoomIds()) {
    ceilings.push(...loadRoom(roomId).ceilings)
  }

  createAutoDoors(DUNGEON_LAYOUT)
  engine.addSystem(doorSystem)

  engine.addSystem(ambientSystem)

  initViewMode(ceilings)
  engine.addSystem(boomFollowSystem)

  setupUi()
}
