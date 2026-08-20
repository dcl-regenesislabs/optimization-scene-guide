import { engine, EngineInfo } from '@dcl/sdk/ecs'

// Renderer frames vs scene ticks, averaged over a half-second window.
// EngineInfo.frameNumber counts engine frames even while the scene is
// throttled, so the two rates diverge when the explorer slows us down.
const SAMPLE_WINDOW = 0.5

let engineFps = 0
let sceneFps = 0
let last = { frame: 0, tick: 0, runtime: 0 }

export function getEngineFps() {
  return engineFps
}

export function getSceneFps() {
  return sceneFps
}

export function fpsSampleSystem() {
  const info = EngineInfo.getOrNull(engine.RootEntity)
  if (!info) return
  const elapsed = info.totalRuntime - last.runtime
  if (elapsed < SAMPLE_WINDOW) return
  engineFps = Math.round((info.frameNumber - last.frame) / elapsed)
  sceneFps = Math.round((info.tickNumber - last.tick) / elapsed)
  last = { frame: info.frameNumber, tick: info.tickNumber, runtime: info.totalRuntime }
}
