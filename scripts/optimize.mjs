/**
 * Reverse the worsen pass: re-share identical textures/materials inside each
 * GLB, drop unused data, re-weld split vertices and clamp textures to 1024²
 * (the production asset-bundle converter's cap — anything above is pure cost).
 *
 * Quantization is deliberately NOT applied: the explorer reads these GLBs
 * directly and KHR_mesh_quantization support is unverified on device.
 *
 *   npm run assets:optimize
 */
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { dedup, prune, weld, textureCompress } from '@gltf-transform/functions'
import { createIO, fmtMB } from './lib/gltf.mjs'

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const MODELS_DIR = path.join(ROOT, 'assets', 'Models')

function* glbs(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) yield* glbs(full)
    else if (entry.name.endsWith('.glb')) yield full
  }
}

async function main() {
  const io = createIO()
  let beforeTotal = 0
  let afterTotal = 0

  for (const file of glbs(MODELS_DIR)) {
    const before = fs.statSync(file).size
    const doc = await io.read(file)
    await doc.transform(
      // re-share byte-identical textures/materials/meshes (worsen gave every
      // material a private copy of the same image)
      dedup(),
      prune(),
      weld(),
      textureCompress({ encoder: sharp, resize: [1024, 1024] })
    )
    await io.write(file, doc)

    const after = fs.statSync(file).size
    beforeTotal += before
    afterTotal += after
    if (after !== before) {
      console.log(`${path.relative(MODELS_DIR, file)}: ${fmtMB(before)} -> ${fmtMB(after)}`)
    }
  }
  console.log(`\ntotal: ${fmtMB(beforeTotal)} -> ${fmtMB(afterTotal)}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
