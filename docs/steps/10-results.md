# Step 10 — results summary

Final before/after static numbers from `docs/asset-report.md` at `step-0` and `pr/09-room-streaming`.

## Static: step-0 vs final

| Metric | step-0 | final (pr/09-room-streaming) | Change |
| --- | --- | --- | --- |
| GLB files on disk | 179 | 111 | –68 |
| Total size on disk | 133 MB | 55 MB | –78 MB |
| Texture images | 353 | 156 | –197 |
| Estimated GPU texture memory | 2645.8 MB | 828.3 MB | –1817.5 MB (~3.2× lower) |
| Triangles, one instance per file | 427,526 | 983,746 | +556,220* |

\* The triangle metric changed meaning after the merge in step 6. Pre-merge it counted each FILE once while the 2,520 tile placements were ignored; post-merge the merged room GLBs contain the placed geometry, so 319k → 984k is the metric finally counting what the camera sees, not a regression.

## Tradeoffs

The per-room merged GLBs each embed their own copy of the KayKit atlas. Texture deduplication cannot cross file boundaries, and the engine caches per src path, so GPU texture memory rose from ~472 MB after the asset-optimize pass back to ~828 MB after the merge. It is still roughly 3× below baseline, and the draw-call collapse is the point of that step.

## Device numbers by video checkpoint

All live cells are `_tbd` until the on-device runs are recorded.

| Checkpoint | Vantage point | FPS | Draw calls | Triangles | Entities | Materials | Textures | Memory |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **V0 — baseline** | Spawn (30, 1, 8) | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ |
| **V0 — baseline** | Corridor (32, 1, 32) | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ |
| **V0 — baseline** | Crypt (50, 1, 40) | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ |
| **V1 — asset pass** | Spawn (30, 1, 8) | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ |
| **V1 — asset pass** | Corridor (32, 1, 32) | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ |
| **V1 — asset pass** | Crypt (50, 1, 40) | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ |
| **V2 — geometry + culling** | Spawn (30, 1, 8) | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ |
| **V2 — geometry + culling** | Corridor (32, 1, 32) | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ |
| **V2 — geometry + culling** | Crypt (50, 1, 40) | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ |
| **V3 — streaming** | Spawn (30, 1, 8) | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ |
| **V3 — streaming** | Corridor (32, 1, 32) | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ |
| **V3 — streaming** | Crypt (50, 1, 40) | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ |
