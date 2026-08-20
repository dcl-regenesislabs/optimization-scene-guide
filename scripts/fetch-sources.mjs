/**
 * Downloads every source model listed in assets.config.mjs into assets-src/,
 * normalizing each through glTF-Transform so the stored source is a
 * self-contained .glb (external textures embedded, all extensions resolved).
 *
 * Also writes assets-src/calibration.json — real bounding boxes, triangle
 * counts, animation clips and texture inventory per model. Several catalog
 * models ship with baked node scales (a "1.2 m" pillar that is really 196 m),
 * so nothing gets placed in the scene until this data exists.
 */
import fs from 'node:fs'
import path from 'node:path'
import { getBounds } from '@gltf-transform/core'
import { inspect, prune } from '@gltf-transform/functions'
import { createIO, fmtMB } from './lib/gltf.mjs'
import { ALL_SOURCES } from './assets.config.mjs'

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const SRC_DIR = path.join(ROOT, 'assets-src')
const TMP_DIR = path.join(SRC_DIR, '.tmp')

const KAYKIT_TEXTURE =
  'https://raw.githubusercontent.com/KayKit-Game-Assets/KayKit-Dungeon-Remastered-1.0/main/addons/kaykit_dungeon_remastered/Assets/texture/dungeon_texture.png'

async function download(url, dest) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`)
  fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()))
}

async function main() {
  fs.mkdirSync(TMP_DIR, { recursive: true })
  // KayKit .glb files may reference the shared atlas by relative URI — keep it
  // next to them so NodeIO can resolve it, then embed it on write.
  const kaykitTexPath = path.join(TMP_DIR, 'dungeon_texture.png')
  if (!fs.existsSync(kaykitTexPath)) await download(KAYKIT_TEXTURE, kaykitTexPath)
  // KayKit gltf files reference '../texture/dungeon_texture.png'
  const textureDir = path.join(SRC_DIR, 'texture')
  fs.mkdirSync(textureDir, { recursive: true })
  fs.copyFileSync(kaykitTexPath, path.join(textureDir, 'dungeon_texture.png'))

  const io = createIO()
  const calibration = []

  for (const model of ALL_SOURCES) {
    const outDir = path.join(SRC_DIR, model.category)
    fs.mkdirSync(outDir, { recursive: true })
    const outPath = path.join(outDir, `${model.name}.glb`)
    const tmpPath = path.join(TMP_DIR, `${model.name}.glb`)

    if (!fs.existsSync(tmpPath)) {
      process.stdout.write(`fetch  ${model.name} ... `)
      await download(model.url, tmpPath)
      console.log(fmtMB(fs.statSync(tmpPath).size))
    }

    const doc = await io.read(tmpPath)
    // KayKit's wall_doorway ships a CLOSED door leaf baked in — strip it so
    // doorways are open passages (the scene gives every mesh full collision).
    if (model.name === 'wall_doorway') {
      for (const node of doc.getRoot().listNodes()) {
        if (/_door$/.test(node.getName())) node.dispose()
      }
    }
    // 'door' is the inverse cut of the same file: keep ONLY the door leaf,
    // re-rooted with its hinge at the origin, so src/dungeon/doors.ts can
    // place it in any doorway and swing it open by rotating the entity.
    if (model.name === 'door') {
      const scene = doc.getRoot().getDefaultScene() ?? doc.getRoot().listScenes()[0]
      const leaf = doc.getRoot().listNodes().find((node) => /_door$/.test(node.getName()))
      if (!leaf) throw new Error('wall_doorway.glb: door leaf node not found')
      leaf.setTranslation([0, 0, 0])
      scene.addChild(leaf)
      for (const node of doc.getRoot().listNodes()) {
        if (node !== leaf) node.dispose()
      }
      await doc.transform(prune()) // drop the orphaned wall geometry
    }
    await io.write(outPath, doc) // re-write: self-contained, embedded resources

    const report = inspect(doc)
    const scene = doc.getRoot().getDefaultScene() ?? doc.getRoot().listScenes()[0]
    const { min, max } = getBounds(scene)
    const size = [max[0] - min[0], max[1] - min[1], max[2] - min[2]]
    const tris = report.meshes.properties.reduce((s, m) => s + m.glPrimitives * m.instances, 0)
    const clips = report.animations.properties.map((a) => a.name)
    const textures = report.textures.properties.map((t) => ({
      name: t.name,
      resolution: t.resolution,
      size: t.size,
      slots: t.slots
    }))

    calibration.push({
      name: model.name,
      category: model.category,
      file: path.relative(ROOT, outPath),
      sizeBytes: fs.statSync(outPath).size,
      bbox: { size, min, max },
      tris,
      clips,
      textures
    })

    const dims = size.map((v) => v.toFixed(2)).join(' × ')
    console.log(
      `  ${model.name}: ${dims} m, ${tris} tris, clips [${clips.join(', ')}]${
        model.animated && clips.length === 0 ? '  !! EXPECTED ANIMATIONS, FOUND NONE' : ''
      }`
    )
    if (model.animated && clips.length === 0) process.exitCode = 1
  }

  fs.writeFileSync(path.join(SRC_DIR, 'calibration.json'), JSON.stringify(calibration, null, 2))
  console.log(`\nwrote assets-src/calibration.json (${calibration.length} models)`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
