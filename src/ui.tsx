import ReactEcs, { Button, Label, ReactEcsRenderer, UiEntity } from '@dcl/sdk/react-ecs'
import { getViewMode, setViewMode, usesBoomCamera, zoomIn, zoomOut, ViewMode } from './dungeon/view-mode'
import { engine } from '@dcl/sdk/ecs'
import { fpsSampleSystem, getEngineFps, getSceneFps } from './fps'

const STEP_LABEL = 'Optimization Guide — Step 0: Unoptimized'

const MODES: { id: ViewMode; label: string }[] = [
  { id: 'first', label: 'First person' },
  { id: 'third', label: 'Third person' },
  { id: 'topdown', label: 'Top-down' },
  { id: 'iso', label: 'Isometric' }
]

function fpsColor(fps: number) {
  if (fps >= 50) return { r: 0.4, g: 1, b: 0.4, a: 1 }
  if (fps >= 25) return { r: 1, g: 0.85, b: 0.3, a: 1 }
  return { r: 1, g: 0.35, b: 0.35, a: 1 }
}

const uiComponent = () => (
  <UiEntity uiTransform={{ width: '100%', height: '100%', positionType: 'absolute' }}>
    <UiEntity
      uiTransform={{
        positionType: 'absolute',
        position: { top: 8, left: '5%' },
        padding: { top: 4, bottom: 4, left: 8, right: 8 },
        flexDirection: 'column'
      }}
      uiBackground={{ color: { r: 0, g: 0, b: 0, a: 0.5 } }}
    >
      <Label
        uiTransform={{ width: 96, height: 22 }}
        value={`FPS  ${getEngineFps()}`}
        fontSize={16}
        color={fpsColor(getEngineFps())}
        textAlign="middle-left"
      />
      <Label
        uiTransform={{ width: 96, height: 18 }}
        value={`tick ${getSceneFps()}`}
        fontSize={13}
        color={fpsColor(getSceneFps())}
        textAlign="middle-left"
      />
    </UiEntity>
    <UiEntity
      uiTransform={{
        width: '100%',
        height: 36,
        positionType: 'absolute',
        position: { top: 8, left: 0 },
        justifyContent: 'center'
      }}
    >
      <Label value={STEP_LABEL} fontSize={18} color={{ r: 1, g: 0.85, b: 0.6, a: 1 }} />
    </UiEntity>
    <UiEntity
      uiTransform={{
        width: 150,
        positionType: 'absolute',
        position: { top: 52, right: 12 },
        flexDirection: 'column'
      }}
    >
      {MODES.map((m) => (
        <Button
          key={m.id}
          uiTransform={{ width: 150, height: 34, margin: { bottom: 6 } }}
          value={m.label}
          fontSize={13}
          variant={getViewMode() === m.id ? 'primary' : 'secondary'}
          onMouseDown={() => setViewMode(m.id)}
        />
      ))}
      {usesBoomCamera() && (
        <UiEntity uiTransform={{ width: 150, height: 34, flexDirection: 'row', justifyContent: 'flex-end' }}>
          <Button
            uiTransform={{ width: 34, height: 34, margin: { right: 6 } }}
            value="-"
            fontSize={20}
            variant="secondary"
            onMouseDown={zoomOut}
          />
          <Button
            uiTransform={{ width: 34, height: 34 }}
            value="+"
            fontSize={20}
            variant="secondary"
            onMouseDown={zoomIn}
          />
        </UiEntity>
      )}
    </UiEntity>
  </UiEntity>
)

export function setupUi() {
  engine.addSystem(fpsSampleSystem)
  ReactEcsRenderer.setUiRenderer(uiComponent, { screenInset: 'interactable' })
}
