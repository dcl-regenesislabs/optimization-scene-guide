# Step 7 — fix per-frame waste

Fixes the bonus planted waste described in `00-baseline.md`: `ghost.ts` rebuilt its patrol route and allocated vectors every frame, and `ambient.ts` ran an unthrottled every-frame distance scan whose result was never used.

## What changed

- Hoisted allocations in `src/dungeon/ghost.ts` and throttled patrol-route recomputation.
- Throttled and removed the unused scan in `src/dungeon/ambient.ts`.
- No asset files change; static numbers are unchanged from step 6.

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

### Live (performance panel, `docs/MEASURING.md`)

| Vantage point | FPS | Draw calls | Triangles | Entities | Materials | Textures | Memory |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Spawn (30, 1, 8) | _tbd (on-device run pending)_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ |
| Corridor (32, 1, 32) | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ |
| Crypt (50, 1, 40) | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ |
