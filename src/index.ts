import { engine } from '@dcl/sdk/ecs'

import { DUNGEON_LAYOUT } from './dungeon/layout'
import { indexLayout, loadRoom } from './dungeon/rooms'
import { cullingSystem } from './dungeon/culling'
import { createAutoDoors, doorSystem } from './dungeon/doors'
import { boomFollowSystem } from './dungeon/view-mode'
import { setupUi } from './ui'
import { visibleFrom } from './dungeon/room-graph'

export function main() {
  // Step 09 — stream rooms on demand. Only the spawn room's 2-hop island
  // is resident at start; the culling system loads/unloads islands as the
  // player crosses doorways.
  indexLayout(DUNGEON_LAYOUT)

  for (const roomId of visibleFrom('sw/entrance')) {
    loadRoom(roomId)
  }

  createAutoDoors(DUNGEON_LAYOUT)
  engine.addSystem(doorSystem)

  engine.addSystem(cullingSystem)
  engine.addSystem(boomFollowSystem)

  setupUi()
}
