/**
 * The anti-pattern factory. Reads clean sources from assets-src/ and writes
 * deliberately-heavy GLBs to assets/Models/:
 *
 *   1. dequantize + unweld     — inflate vertex data (~3x), visually identical
 *   2. un-share meshes/accessors — every instance gets private geometry bytes
 *   3. upscale textures        — lanczos3 to 1024/2048/4096, zero visual gain
 *   4. un-share textures       — each material embeds its own copy of the image
 *   5. duplicate files         — <out>_01..NN.glb byte-identical copies; the
 *                                engine caches by src path, so N paths = N
 *                                downloads and N GPU uploads
 *
 * Each step is the exact inverse of one optimization the guide applies later
 * (weld/quantize, dedup, textureCompress/resize, shared-file reuse).
 * Animations are asserted byte-equal in structure before/after.
 */
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { dequantize, unweld, listTextureSlots, inspect } from '@gltf-transform/functions'
import { createIO, fmtMB, gpuTextureBytes, animSignature, assertAnimationsEqual } from './lib/gltf.mjs'
import { MODELS, SHELL_PIECE_MODELS } from './assets.config.mjs'

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const OUT_ROOT = path.join(ROOT, 'assets', 'Models')
const FORCE = process.argv.includes('--force')
const GPU_HARD_LIMIT = 4 * 1024 ** 3 // refuse above this without --force

/** Give every node its own private mesh and every mesh private accessors, so
 *  nothing in the file shares vertex data (inverse of the later dedup()). */
function unshareGeometry(doc) {
  const meshUsers = new Map()
  for (const node of doc.getRoot().listNodes()) {
    const mesh = node.getMesh()
    if (!mesh) continue
    meshUsers.set(mesh, (meshUsers.get(mesh) ?? 0) + 1)
  }
  for (const node of doc.getRoot().listNodes()) {
    const mesh = node.getMesh()
    if (mesh && meshUsers.get(mesh) > 1) {
      meshUsers.set(mesh, meshUsers.get(mesh) - 1)
      node.setMesh(mesh.clone())
    }
  }
  const seen = new Set()
  for (const mesh of doc.getRoot().listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      for (const semantic of prim.listSemantics()) {
        const acc = prim.getAttribute(semantic)
        if (seen.has(acc)) prim.setAttribute(semantic, acc.clone())
        else seen.add(acc)
      }
      const indices = prim.getIndices()
      if (indices) {
        if (seen.has(indices)) prim.setIndices(indices.clone())
        else seen.add(indices)
      }
    }
  }
}

async function upscaleTextures(doc, cfg) {
  for (const tex of doc.getRoot().listTextures()) {
    const size = tex.getSize()
    if (!size) continue
    const [w, h] = size
    if (Math.max(w, h) >= cfg.upscale) continue
    // normal / occlusion data does not survive jpeg artifacts — keep png there
    const slots = listTextureSlots(tex)
    const isDataMap = slots.some((s) => /normal|occlusion/i.test(s))
    const format = isDataMap ? 'png' : cfg.format
    const pipeline = sharp(tex.getImage()).resize(cfg.upscale, cfg.upscale, {
      kernel: 'lanczos3',
      fit: 'fill'
    })
    const buf =
      format === 'jpeg'
        ? await pipeline.jpeg({ quality: 92, chromaSubsampling: '4:4:4' }).toBuffer()
        : await pipeline.png({ compressionLevel: 6 }).toBuffer()
    tex.setImage(new Uint8Array(buf)).setMimeType(`image/${format}`).setURI('')
  }
}

/** Re-embed a private copy of the image per material slot (inverse of dedup({textures:true})). */
function unshareTextures(doc) {
  const SLOT_PAIRS = [
    ['getBaseColorTexture', 'setBaseColorTexture'],
    ['getMetallicRoughnessTexture', 'setMetallicRoughnessTexture'],
    ['getNormalTexture', 'setNormalTexture'],
    ['getOcclusionTexture', 'setOcclusionTexture'],
    ['getEmissiveTexture', 'setEmissiveTexture']
  ]
  const seen = new Set()
  for (const material of doc.getRoot().listMaterials()) {
    for (const [get, set] of SLOT_PAIRS) {
      const tex = material[get]()
      if (!tex) continue
      if (seen.has(tex)) {
        const copy = tex.clone().setName(`${tex.getName()}_copy`)
        copy.setImage(tex.getImage().slice()) // distinct bytes: defeat writer identity-dedup
        material[set](copy)
      } else {
        seen.add(tex)
      }
    }
  }
}

async function worsenModel(io, name, srcPath, cfg) {
  const doc = await io.read(srcPath)
  const animsBefore = animSignature(doc)

  await doc.transform(dequantize(), unweld())
  unshareGeometry(doc)
  await upscaleTextures(doc, cfg)
  if (cfg.unshareTextures) unshareTextures(doc)

  assertAnimationsEqual(animsBefore, animSignature(doc), name)

  const primary = path.join(OUT_ROOT, cfg.duplicate > 0 ? `${cfg.out}_01.glb` : `${cfg.out}.glb`)
  fs.mkdirSync(path.dirname(primary), { recursive: true })
  await io.write(primary, doc)
  for (let i = 2; i <= cfg.duplicate; i++) {
    fs.copyFileSync(primary, path.join(OUT_ROOT, `${cfg.out}_${String(i).padStart(2, '0')}.glb`))
  }

  const report = inspect(doc)
  const gpuPerFile = report.textures.properties.reduce((sum, t) => {
    const [w, h] = t.resolution.split('x').map(Number)
    return sum + gpuTextureBytes(w, h)
  }, 0)
  const copies = Math.max(1, cfg.duplicate)
  const outBytes = fs.statSync(primary).size * copies
  console.log(
    `${name.padEnd(22)} ${fmtMB(fs.statSync(srcPath).size).padStart(9)} -> ${fmtMB(fs.statSync(primary).size).padStart(9)}` +
      ` x${String(copies).padEnd(3)} tex ${report.textures.properties.length}, GPU ${fmtMB(gpuPerFile * copies)}`
  )
  return { disk: outBytes, gpu: gpuPerFile * copies }
}

async function main() {
  const io = createIO()
  fs.rmSync(OUT_ROOT, { recursive: true, force: true })

  let disk = 0
  let gpu = 0
  const jobs = [
    ...SHELL_PIECE_MODELS.map((m) => ({
      name: m.name,
      src: path.join(ROOT, 'assets-src', m.category, `${m.name}.glb`),
      cfg: m.worsen
    })),
    ...MODELS.map((m) => ({
      name: m.name,
      src: path.join(ROOT, 'assets-src', m.category, `${m.name}.glb`),
      cfg: m.worsen
    }))
  ]
  for (const job of jobs) {
    const res = await worsenModel(io, job.name, job.src, job.cfg)
    disk += res.disk
    gpu += res.gpu
  }

  console.log(`\ntotal on disk: ${fmtMB(disk)}   estimated GPU texture memory: ${fmtMB(gpu)}`)
  if (gpu > GPU_HARD_LIMIT && !FORCE) {
    console.error('estimated GPU texture memory exceeds 4 GB — rerun with --force if you really mean it')
    process.exit(1)
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
