# Step 6 — merge architecture tiles

Fixes anti-pattern #1 from step 0: **heavy, unmerged geometry**. The baseline architecture was built from **2,520 individually-placed tile entities** cycling 31 duplicated copies of five KayKit tile models; nothing was merged, so renderers and draw calls exploded. Hero props were unsplittable monoliths.

## What changed

- Baked each room's shell tiles into one merged GLB per room, plus a separate ceiling GLB, under `assets/Models/merged/`.
- Moved the original shell pieces to `assets-src/shell-pieces/` for reproducibility.
- Draw-call count collapses, but each merged GLB embeds its own copy of the KayKit atlas.

## Numbers

### Static (`docs/asset-report.md`)

| Metric | Value |
| --- | --- |
| GLB files | 111 |
| Size on disk | 55 MB |
| Triangles (one instance per file) | 983,746 |
| Materials | 177 |
| Texture images | 156 |
| Estimated GPU texture memory | 828.3 MB |

The triangle metric changed meaning after this step. Pre-merge it counted each FILE once while the 2,520 tile placements were ignored; post-merge the merged room GLBs contain the placed geometry, so 319k → 984k is the metric finally counting what the camera sees, not a regression.

### Live (performance panel, `docs/MEASURING.md`)

| Vantage point | FPS | Draw calls | Triangles | Entities | Materials | Textures | Memory |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Spawn (30, 1, 8) | _tbd (on-device run pending)_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ |
| Corridor (32, 1, 32) | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ |
| Crypt (50, 1, 40) | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ |
