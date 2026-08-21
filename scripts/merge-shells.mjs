/**
 * Merge the dungeon's per-tile architecture (~2,520 individually-placed
 * floor/wall/ceiling entities) into ONE static GLB per room — the geometry
 * half of anti-pattern #1. Every room gets:
 *
 *   assets/Models/merged/<q>_<room>.glb          floors + walls (+doorway frames)
 *   assets/Models/merged/<q>_<room>_ceiling.glb  ceiling tiles (view modes hide these)
 *
 * The door LEAF (shell/door) is dynamic and stays a separate model.
 * Sources live in assets-src/shell-pieces/ (moved out of the deployed bundle).
 *
 * Self-check: after building each GLB, its node-bounds AABB must sit inside
 * the room's layout rect (+2 m margin) — catches a wrong rotation convention
 * before anything ships to a device.
 *
 *   npm run assets:merge-shells
 */
import fs from 'node:fs'
import path from 'node:path'
import { build } from 'esbuild'
import { Document, getBounds } from '@gltf-transform/core'
import { dedup, prune, weld, flatten, join, mergeDocuments, unpartition } from '@gltf-transform/functions'
import { createIO, fmtMB } from './lib/gltf.mjs'

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const PIECES_DIR = path.join(ROOT, 'assets-src', 'shell-pieces')
const OUT_DIR = path.join(ROOT, 'assets', 'Models', 'merged')

// bundle the TS layout (pure data, no engine imports) and load DUNGEON_LAYOUT + MODEL_INFO
let cachedLayout = null
async function loadLayout() {
  if (cachedLayout) return cachedLayout
  const cacheDir = path.join(ROOT, 'node_modules', '.cache')
  const opts = { bundle: true, format: 'esm', logLevel: 'silent' }
  await build({ ...opts, entryPoints: [path.join(ROOT, 'src', 'dungeon', 'layout', 'index.ts')], outfile: path.join(cacheDir, 'dungeon-layout.mjs') })
  await build({ ...opts, entryPoints: [path.join(ROOT, 'src', 'dungeon', 'types.ts')], outfile: path.join(cacheDir, 'dungeon-types.mjs') })
  const layout = await import(path.join(cacheDir, 'dungeon-layout.mjs'))
  const types = await import(path.join(cacheDir, 'dungeon-types.mjs'))
  cachedLayout = { DUNGEON_LAYOUT: layout.DUNGEON_LAYOUT, MODEL_INFO: types.MODEL_INFO, ROOMS: types.ROOMS }
  return cachedLayout
}

const DEG = Math.PI / 180

// The explorer X-mirrors GLB content on import (left→right-handed conversion):
// per-entity rendering is EntityTransform · Flip · glbLocal. Baking world
// transforms into the GLB must pre-conjugate by that flip (B = F·M·F) so the
// merged content lands identically: F·B = M·F. F = diag(-1, 1, 1) — negate x
// of the translation and mirror the linear part's signs accordingly.
// (Probe-verified on the prod mobile client: a GLB with a cube baked at node
// offset (10,1,4) on an entity at (30,0,8) renders at (20,1,12) — x mirrored,
// z as authored. Wrongly-conjugated content lands outside the scene bounds
// and is silently culled, so "doesn't render" means displaced, not failed.
// When re-verifying on a device, bust the PATH-keyed content cache first:
// changed bytes under an unchanged path are served stale.)
function conjugateByContentFlip(m) {
  const F = [-1, 1, 1]
  const out = m.slice()
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 3; row++) {
      out[col * 4 + row] = m[col * 4 + row] * F[row] * (col < 3 ? F[col] : 1)
    }
  }
  return out
}

/** col-major 4x4 for T(position) * R(euler deg) * T(offset) * S(scale); rotX/rotY never both set */
function placementMatrix(p, info) {
  const sx = Math.sin((p.rotationX ?? 0) * DEG)
  const cx = Math.cos((p.rotationX ?? 0) * DEG)
  const sy = Math.sin((p.rotationY ?? 0) * DEG)
  const cy = Math.cos((p.rotationY ?? 0) * DEG)
  // R = Ry * Rx (row-major 3x3)
  const r = [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy]
  const s = info.scale
  const o = info.offset
  const tx = p.position.x + r[0] * o.x + r[3] * o.y + r[6] * o.z
  const ty = p.position.y + r[1] * o.x + r[4] * o.y + r[7] * o.z
  const tz = p.position.z + r[2] * o.x + r[5] * o.y + r[8] * o.z
  // prettier-ignore
  return [
    r[0] * s, r[1] * s, r[2] * s, 0,
    r[3] * s, r[4] * s, r[5] * s, 0,
    r[6] * s, r[7] * s, r[8] * s, 0,
    tx, ty, tz, 1
  ]
}

async function main() {
  const { DUNGEON_LAYOUT, MODEL_INFO, ROOMS } = await loadLayout()
  const io = createIO()
  fs.mkdirSync(OUT_DIR, { recursive: true })

  // shell pieces only; the door leaf is dynamic (doors.ts) and stays out
  const isShell = (p) => p.model.startsWith('shell/') && p.model !== 'shell/door'
  const shell = DUNGEON_LAYOUT.filter(isShell)

  // group by room, ceilings (rotationX set) apart
  const groups = new Map()
  for (const p of shell) {
    const ceiling = (p.rotationX ?? 0) !== 0
    const key = `${p.room.replace('/', '_')}${ceiling ? '_ceiling' : ''}`
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(p)
  }

  const srcCache = new Map()
  const readPiece = (model) => {
    if (!srcCache.has(model)) {
      srcCache.set(model, io.read(path.join(PIECES_DIR, `${model.replace('shell/', '')}_01.glb`)))
    }
    return srcCache.get(model)
  }

  let total = 0
  for (const [key, placements] of groups) {
    const doc = new Document()
    doc.createBuffer()
    const scene = doc.createScene(key)
    doc.getRoot().setDefaultScene(scene)

    for (const p of placements) {
      const srcDoc = await readPiece(p.model)
      const map = mergeDocuments(doc, srcDoc)
      const mergedScene = map.get(srcDoc.getRoot().listScenes()[0])
      const parent = doc.createNode().setMatrix(conjugateByContentFlip(placementMatrix(p, MODEL_INFO[p.model])))
      for (const child of mergedScene.listChildren()) parent.addChild(child)
      scene.addChild(parent)
      mergedScene.dispose()
    }

    await doc.transform(flatten(), join({ keepNamed: false }), dedup(), weld(), prune(), unpartition())

    // self-check: bounds must sit inside the room rect with Z negated (+2 m margin)
    const roomId = key.replace(/_ceiling$/, '').replace(/^([a-z]+)_([a-zA-Z]+)$/, '$1/$2')
    const room = ROOMS[roomId]
    const b = getBounds(scene)
    const M = 2
    // X hugs the room rect as authored; Z is negated by the content flip; Y
    // sanity-checks 0..10 (the grand boss doorway arch rises to 8 m)
    const ok =
      b.min[0] >= -room.max.x - M && b.max[0] <= -room.min.x + M &&
      b.min[2] >= room.min.z - M && b.max[2] <= room.max.z + M &&
      b.min[1] >= -M && b.max[1] <= 10
    if (!ok) {
      throw new Error(
        `merged shell ${key} out of room bounds: room ${JSON.stringify(room)} got ${JSON.stringify(b)}`
      )
    }

    const out = path.join(OUT_DIR, `${key}.glb`)
    await io.write(out, doc)
    total += fs.statSync(out).size
    console.log(`${key}: ${placements.length} tiles -> ${fmtMB(fs.statSync(out).size)}`)
  }
  console.log(`\n${groups.size} merged GLBs, ${fmtMB(total)} total`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
