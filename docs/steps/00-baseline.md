# Step 0 — the unoptimized dungeon (baseline)

A fully enclosed dungeon of four connected 9-room wings — 36 rooms — on 8x8 parcels
(128×128 m), built to be heavy on purpose. Each wing is a copy of the same 64×64 m layout,
connected to its neighbors by doorways cut through the shared outer walls. This document is
the baseline every later step is measured against.

## What is planted where

| Anti-pattern | Implementation |
|---|---|
| Heavy, unmerged geometry | the architecture is **2,520 individually-placed tile entities** (~5,000 entities counting anchors — nothing merged, renderers/draw calls explode) cycling 31 duplicated copies of 5 KayKit tile models, each re-embedding the same 1024² atlas; hero props are unsplittable monoliths (119k-tri `tombs`, 113k-tri `dungeon_clutter`) |
| Senseless colliders | `visibleMeshesCollisionMask: 3, invisibleMeshesCollisionMask: 3` on **every** placement — the 119k-tri `tombs` set and 113k-tri `dungeon_clutter` set are full-resolution physics bodies; models shipping hidden `_collider` meshes (king, knight statues) register them twice |
| Everything loads at once | all ~3,200 placements across 36 rooms spawn in `main()`; each wing's vault + crypt alone hide ~245k triangles the player cannot see from spawn — ~1M triangles of hidden hero props scene-wide |
| Oversized textures | every texture upscaled to 1024–4096² (production asset bundles cap at 1024, so the excess is pure cost); `tombs` carries 4096² PNGs |
| Duplicated resources | **179 GLB files, ~136 of them byte-identical copies** (18 torches, 12 walls, 12 floor tiles, 10 crates, 10 swords, 10 bookshelves…); the engine caches per src path so each is downloaded, decoded and GPU-uploaded separately. Materials inside each GLB also embed private copies of the same texture image |
| Material spam | each throne room's trophy mosaic (96 wall tiles) + two treasure heaps (30 cubes each) are plain-cube entities where **every cube authors its own unique PBR material** — 156 per throne room × 4 wings = **624 unique materials** (64-parcel guideline: ~120 for the whole scene); every cube also carries a pointless physics + pointer collider |

Bonus planted code waste: `ghost.ts` (rebuilds its patrol route + allocates every frame) and
`ambient.ts` (unthrottled every-frame distance scan over all entities, result unused).

## Static numbers (from `docs/asset-report.md`, `npm run assets:report`)

| Metric | Value | 64-parcel limit |
|---|---|---|
| GLB files on disk | 179 | — |
| Assets on disk | 132.6 MB | 300 MB deploy cap |
| Triangles, counting each FILE once (the scene places many entities per file — floors/walls alone are 2,520 placements) | 427,526 | **640,000** |
| Texture images across files | 353 | **60** |
| Estimated GPU texture memory | ~2.6 GB | — |

## Live numbers (performance panel, protocol in `docs/MEASURING.md`)

| Vantage point | FPS | Draw calls | Triangles | Entities | Materials | Textures | Memory |
|---|---|---|---|---|---|---|---|
| Spawn (30, 1, 8) | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ |
| Corridor (32, 1, 32) | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ |
| Crypt (50, 1, 40) | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ |

## Gotchas worth knowing (they become lessons later)

- **A GLB with animation clips but no `Animator` silently loops clip 0.** This dungeon has ~17
  animated models; without explicit Animators the graves would pop zombie hands and the cell
  doors would swing forever. Every animated placement wires its ambience clip deliberately
  (`src/dungeon/layout/helpers.ts`).
- **Catalog bounding boxes lie.** Several sources ship baked node scales or far-away pivots (a
  "1.2 m" pillar that measures 196 m, a cell door pivoted 67 m from its mesh, skeleton hands 7.5 m
  underground). `scripts/fetch-sources.mjs` measures real bounds into `assets-src/calibration.json`
  and every placement goes through the scale/offset table in `src/dungeon/types.ts`.
- **The engine frustum-culls per object but never occlusion-culls.** Standing in the corridor,
  the boss chamber, library, armory and both 100k+-triangle prop sets render right through the
  stone walls whenever they are inside the camera frustum.
