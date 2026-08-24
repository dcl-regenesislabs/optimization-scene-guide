# Optimization Scene Guide

An educational Decentraland SDK7 scene that starts **deliberately unoptimized** and gets fixed
one optimization pass per commit. The scene is a fully enclosed dungeon — four connected 9-room
wings (36 rooms) on 8x8 parcels — stuffed with heavy models, duplicated assets, oversized textures and senseless
colliders. Each later commit applies exactly one technique and records the before/after numbers,
so the git history *is* the guide.

## Run it

```bash
npm install
npm run start        # preview; press P for the performance panel
```

Getting around: every doorway has a door that swings open automatically as you approach —
always away from you, never into your face — and closes behind you. The four wings connect in a loop — each throne room's back door leads into
the next wing's entrance hall. Throne rooms announce themselves with a crimson glow and
glowing skulls at the grand double door; inside, a stained-glass trophy mosaic and two
treasure heaps glitter behind the throne (every cube its own material — see anti-pattern 6).

## The 6 planted anti-patterns (step 0)

| # | Anti-pattern | Where to see it |
|---|---|---|
| 1 | **Heavy, unmerged geometry** — the architecture is assembled from **2,520 individually-placed tile entities** (no merging anywhere: renderers and draw calls explode), while hero props are giant monoliths (a 119k-triangle tomb set, a 113k-triangle clutter set) that can never be partially culled | `src/dungeon/layout/shell.ts`, `docs/asset-report.md` |
| 2 | **Senseless colliders** — every model gets `visibleMeshesCollisionMask: 3` AND `invisibleMeshesCollisionMask: 3`: full-resolution physics + pointer collision on decorative bones, 119k-triangle tomb sets, even hidden `_collider` helper meshes get registered twice | `src/dungeon/spawner.ts` |
| 3 | **Everything loads at once** — all 36 rooms across four dungeon wings (~3,200 placements) spawn in `main()` before the player takes a step; the engine has no occlusion culling, so enclosed rooms you cannot see still render whenever they're in the view frustum | `src/dungeon/layout/index.ts` |
| 4 | **Oversized textures** — textures upscaled to 1024–4096² (the production asset-bundle converter caps at 1024, so anything above is pure waste); ~2.5 GB of estimated GPU texture memory | `scripts/worsen.mjs`, `docs/asset-report.md` |
| 5 | **Duplicated resources** — 179 GLB files of which ~136 are byte-identical copies (`torch_01..18.glb`, `wall_01..12.glb`…); the engine caches per src path, so every copy is a separate download, decode and GPU upload. Inside each GLB, materials also embed their own private copy of the same texture | `docs/asset-report.md` |
| 6 | **Material spam** — every throne room's trophy mosaic and treasure heaps are plain cubes where EVERY cube authors its own unique PBR material (unique albedo/metallic/roughness/emissive): **624 unique materials** from one decorative feature vs the ~120-material 64-parcel guideline; a shared palette of ~6 would look identical. Each cube also drags along a pointless physics + pointer collider | `src/dungeon/hoard.ts` |

Bonus bad code, fixed in its own step: a ghost-patrol system that rebuilds its route and allocates
vectors every frame, and an unthrottled every-frame distance scan whose result is never used
(`src/dungeon/ghost.ts`, `src/dungeon/ambient.ts`).

## The steps

Stacked PRs, one optimization technique each, on top of a clean room-scoped architecture.
Every PR body explains the technique; every PR appends its row to the measurement tables in
`docs/steps/`. Four demo videos are recorded at the marked checkpoints (V0–V3).

| PR | Branch | Technique | Video |
|---|---|---|---|
| 0 | `step-0` (main) | the unoptimized dungeon, measured | **V0 — before** |
| 1 | `pr/01-room-architecture` | room-scoped loaders & systems — pure refactor, zero perf change, anti-patterns preserved | — |
| 2 | `pr/02-dedup-glbs` | deduplicate GLB assets — many byte-identical files → one shared `.glb` per model | **V1** |
| 3 | `pr/03-colliders` | right-size colliders — per-role collision masks; no colliders on decoration | **V1** |
| 4 | `pr/04-asset-optimize` | gltf-transform resize/weld/quantize/dedup on models & textures | **V1** |
| 5 | `pr/05-hoard-palette` | hoard material palette — 624 unique materials → ~6 shared | **V1** |
| 6 | `pr/06-merge-shells` | merge the 2,520 architecture tiles into one GLB per room | **V2** |
| 7 | `pr/07-per-frame` | fix per-frame waste — hoisted allocations, throttled systems | **V2** |
| 8 | `pr/08-visibility-culling` | room-based visibility culling via `VisibilityComponent` | **V2** |
| 9 | `pr/09-room-streaming` | load/unload rooms on demand — `TriggerArea` doorways as portals | **V3** |
| 10 | `pr/10-results` | final before/after table | **V3 — after** |

Measurements are taken the same way every step — see `docs/MEASURING.md`. Asset damage is
tracked by `npm run assets:report` → `docs/asset-report.md`; the diff of that file per commit is
the evidence.

## Asset pipeline

Sources are downloaded and *worsened* on purpose — see `scripts/assets.config.mjs` for exactly
how each model was made heavy (`npm run assets:rebuild` reproduces everything from scratch):

- `scripts/fetch-sources.mjs` — downloads clean sources into `assets-src/`, measures real bounds
  (many models ship baked scales — a "1.2 m" pillar that is really 196 m) into `calibration.json`
- `scripts/worsen.mjs` — unwelds/dequantizes geometry, upscales textures, un-shares textures per
  material, and writes byte-identical duplicate files
- `scripts/report.mjs` — writes the damage report

`main.composite` is intentionally left as the empty template file: this guide authors entities in
TypeScript because later steps manage them at runtime (culling, streaming). Note the repo carries
~150 MB of deliberately-bloated binaries; that is the point.

## Asset credits

- Dungeon architecture: [KayKit Dungeon Remastered](https://kaylousberg.com/game-assets/dungeon-remastered)
  by Kay Lousberg — CC0
- Props, furniture and creatures: the free [OpenDCL model catalog](https://models.dclregenesislabs.xyz)
  (per-model source URLs in `scripts/assets.config.mjs`)
