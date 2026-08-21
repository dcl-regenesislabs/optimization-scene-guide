import ReactEcs, { Button, Label, ReactEcsRenderer, UiEntity } from '@dcl/sdk/react-ecs'
import { getViewMode, setViewMode, usesBoomCamera, zoomIn, zoomOut, ViewMode } from './dungeon/view-mode'


const STEP_LABEL = 'Optimization Guide — V4: Collider Primitives'

const MODES: { id: ViewMode; label: string }[] = [
  { id: 'first', label: 'First person' },
  { id: 'third', label: 'Third person' },
  { id: 'topdown', label: 'Top-down' },
  { id: 'iso', label: 'Isometric' }
]

const uiComponent = () => (
  <UiEntity uiTransform={{ width: '100%', height: '100%', positionType: 'absolute' }}>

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
  // no scene-side FPS meter: EngineInfo frame/tick rates don't match the
  // renderer's real fps — the client's own counter (bottom-center) is the
  // number that matters in the recordings
  ReactEcsRenderer.setUiRenderer(uiComponent, { screenInset: 'interactable' })
}
