import { createHash } from 'node:crypto'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'

const [major] = process.versions.node.split('.').map(Number)
if (major < 20) {
  console.error(`Node >= 20 required (sharp 0.34), found ${process.versions.node}`)
  process.exit(1)
}

export function createIO() {
  return new NodeIO().registerExtensions(ALL_EXTENSIONS)
}

export function sha1(buf) {
  return createHash('sha1').update(buf).digest('hex')
}

/** Estimated GPU memory for one RGBA texture with mips: w*h*4*1.33 */
export function gpuTextureBytes(w, h) {
  return Math.round(w * h * 4 * 1.33)
}

export function fmtMB(bytes) {
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

export function mdTable(headers, rows) {
  const line = (cells) => `| ${cells.join(' | ')} |`
  return [line(headers), line(headers.map(() => '---')), ...rows.map(line)].join('\n')
}

/** Snapshot of animation structure, used to assert worsening never touches animation data. */
export function animSignature(doc) {
  return doc
    .getRoot()
    .listAnimations()
    .map((anim) => ({
      name: anim.getName(),
      channels: anim.listChannels().length,
      samplers: anim.listSamplers().length,
      keyframes: anim
        .listSamplers()
        .reduce((sum, s) => sum + (s.getInput() ? s.getInput().getCount() : 0), 0)
    }))
}

export function assertAnimationsEqual(before, after, label) {
  const a = JSON.stringify(before)
  const b = JSON.stringify(after)
  if (a !== b) {
    throw new Error(`Animation data changed while worsening ${label}:\nbefore ${a}\nafter  ${b}`)
  }
}
