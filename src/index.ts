import { engine } from '@dcl/sdk/ecs'

import { DUNGEON_LAYOUT } from './dungeon/layout'
import { indexLayout, loadRoom, allRoomIds } from './dungeon/rooms'
import { cullingSystem } from './dungeon/culling'
import { createAutoDoors, doorSystem } from './dungeon/doors'
import { boomFollowSystem } from './dungeon/view-mode'
import { setupUi } from './ui'

export function main() {
  // Step 0 — the deliberately-unoptimized dungeon.
  // Every room loads HERE, at scene start, no matter where the player is
  // (anti-pattern #3). The room-scoped loaders just organize the spawn;
  // later steps drive *when* each room loads.
  indexLayout(DUNGEON_LAYOUT)

  for (const roomId of allRoomIds()) {
    loadRoom(roomId)
  }

  createAutoDoors(DUNGEON_LAYOUT)
  engine.addSystem(doorSystem)

  engine.addSystem(cullingSystem)
  engine.addSystem(boomFollowSystem)

  setupUi()
}
