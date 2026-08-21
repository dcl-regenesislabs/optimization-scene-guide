import { engine } from '@dcl/sdk/ecs'

import { DUNGEON_LAYOUT } from './dungeon/layout'
import { spawnDungeon } from './dungeon/spawner'
import { createGhostSystem } from './dungeon/ghost'
import { ambientSystem } from './dungeon/ambient'
import { createRoomLights } from './dungeon/lights'
import { createBossHoards } from './dungeon/hoard'
import { createAutoDoors, doorSystem } from './dungeon/doors'
import { initViewMode, boomFollowSystem } from './dungeon/view-mode'
import { setupUi } from './ui'
import { hideAvatars } from './dungeon/no-avatars'

export function main() {
  // Step 0 — the deliberately-unoptimized dungeon.
  // Everything spawns HERE, at scene start, no matter where the player is.
  const dungeon = spawnDungeon(DUNGEON_LAYOUT)

  createRoomLights()
  createBossHoards()
  createAutoDoors(DUNGEON_LAYOUT)
  engine.addSystem(doorSystem)

  for (const ghostAnchor of dungeon.ghostAnchors) engine.addSystem(createGhostSystem(ghostAnchor))
  engine.addSystem(ambientSystem)

  initViewMode(dungeon.ceilings)
  engine.addSystem(boomFollowSystem)

  hideAvatars()
  setupUi()
}
