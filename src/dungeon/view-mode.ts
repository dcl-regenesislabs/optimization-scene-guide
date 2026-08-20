import {
  engine,
  Entity,
  Transform,
  VirtualCamera,
  MainCamera,
  VisibilityComponent,
  CameraModeArea,
  CameraType
} from '@dcl/sdk/ecs'
import { Vector3, Quaternion } from '@dcl/sdk/math'

/**
 * View selector:
 *  - first  : forced first-person camera (CameraModeArea over the whole scene)
 *  - third  : forced third-person camera
 *  - topdown: virtual camera straight above the player, ceilings hidden
 *  - iso    : Diablo/LoL-style camera — pitched ~50° from the south-west
 *             diagonal, looking north-east at the player, ceilings hidden
 * The +/- UI buttons change the boom distance for topdown and iso.
 */
export type ViewMode = 'first' | 'third' | 'topdown' | 'iso'

const ISO_PITCH_DEG = 50
const ISO_YAW_DEG = 45
const DEFAULT_DIST = 18
const MIN_DIST = 6
const MAX_DIST = 70
const ZOOM_STEP = 4

/** center/size of the whole 128x128 m scene, for the camera-forcing area */
const SCENE_CENTER = Vector3.create(64, 8, 64)
const SCENE_AREA = Vector3.create(128, 16, 128)

const DEG = Math.PI / 180

let mode: ViewMode = 'third'
let cameraDistance = DEFAULT_DIST
let camEntity: Entity | null = null
let modeAreaEntity: Entity | null = null
let ceilings: Entity[] = []

export function initViewMode(ceilingEntities: Entity[]) {
  ceilings = ceilingEntities
}

export function getViewMode() {
  return mode
}

export function usesBoomCamera() {
  return mode === 'topdown' || mode === 'iso'
}

export function zoomIn() {
  cameraDistance = Math.max(MIN_DIST, cameraDistance - ZOOM_STEP)
}

export function zoomOut() {
  cameraDistance = Math.min(MAX_DIST, cameraDistance + ZOOM_STEP)
}

/** Camera offset from the player and the fixed camera orientation, per mode. */
function boom(): { offset: Vector3; rotation: Quaternion } | null {
  if (mode === 'topdown') {
    return {
      offset: Vector3.create(0, cameraDistance, 0),
      rotation: Quaternion.fromEulerDegrees(90, 0, 0)
    }
  }
  if (mode === 'iso') {
    const horizontal = Math.cos(ISO_PITCH_DEG * DEG) * cameraDistance
    return {
      offset: Vector3.create(
        -Math.sin(ISO_YAW_DEG * DEG) * horizontal,
        Math.sin(ISO_PITCH_DEG * DEG) * cameraDistance,
        -Math.cos(ISO_YAW_DEG * DEG) * horizontal
      ),
      rotation: Quaternion.fromEulerDegrees(ISO_PITCH_DEG, ISO_YAW_DEG, 0)
    }
  }
  return null
}

export function setViewMode(next: ViewMode) {
  mode = next
  const boomCam = usesBoomCamera()

  // ceilings only get in the way of the overhead cameras
  for (const entity of ceilings) VisibilityComponent.createOrReplace(entity, { visible: !boomCam })

  // forced player-camera modes. The explorer's camera-mode detector is
  // event-driven (physics area enter/exit) and the renderer updates the mode
  // of an existing area IN PLACE — so while the player stands inside the area
  // a mode change on the same entity is never re-read. Spawning a fresh area
  // entity per switch produces an exit + enter, which always re-applies.
  if (modeAreaEntity) {
    engine.removeEntity(modeAreaEntity)
    modeAreaEntity = null
  }
  if (mode === 'first' || mode === 'third') {
    modeAreaEntity = engine.addEntity()
    Transform.create(modeAreaEntity, { position: SCENE_CENTER })
    CameraModeArea.create(modeAreaEntity, {
      area: SCENE_AREA,
      mode: mode === 'first' ? CameraType.CT_FIRST_PERSON : CameraType.CT_THIRD_PERSON
    })
  }

  // boom camera modes
  if (boomCam) {
    if (!camEntity) {
      camEntity = engine.addEntity()
      Transform.create(camEntity, { position: Vector3.create(32, 20, 32) })
      VirtualCamera.create(camEntity, {})
    }
    followPlayer()
    MainCamera.createOrReplace(engine.CameraEntity, { virtualCameraEntity: camEntity })
  } else {
    MainCamera.createOrReplace(engine.CameraEntity, { virtualCameraEntity: undefined })
  }
}

function followPlayer() {
  const config = boom()
  if (!config || !camEntity) return
  const player = Transform.getOrNull(engine.PlayerEntity)
  if (!player) return
  const cam = Transform.getMutable(camEntity)
  cam.position.x = player.position.x + config.offset.x
  cam.position.y = player.position.y + config.offset.y
  cam.position.z = player.position.z + config.offset.z
  cam.rotation = config.rotation
}

/** Keeps the boom camera glued to the player while topdown/iso is active. */
export function boomFollowSystem() {
  if (!usesBoomCamera()) return
  followPlayer()
}
