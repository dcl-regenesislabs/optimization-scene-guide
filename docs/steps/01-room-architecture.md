# Step 1 — room-scoped architecture

This PR is a pure refactor. It does **not** remove any of the six anti-patterns from step 0; it preserves them so later optimizations have a clean, room-scoped target. `src/dungeon/rooms.ts` is introduced, and the loaders, lights, spawner, and hoard systems are split into per-room helpers.

## Anti-pattern preserved

All six baseline anti-patterns remain intact — heavy unmerged tiles, senseless colliders, everything spawning at once, oversized textures, duplicated GLBs, and material-spam hoards.

## What changed

- Added `src/dungeon/rooms.ts` and moved room spawning logic out of `main()`.
- Split `src/dungeon/lights.ts`, `spawner.ts`, and `hoard.ts` into room-scoped helpers.
- No asset or runtime numbers change.

## Numbers

### Static (`docs/asset-report.md`)

| Metric | Value |
| --- | --- |
| GLB files | 179 |
| Size on disk | 133 MB |
| Triangles (one instance per file) | 427,526 |
| Materials | 336 |
| Texture images | 353 |
| Estimated GPU texture memory | 2645.8 MB |

### Live (performance panel, `docs/MEASURING.md`)

| Vantage point | FPS | Draw calls | Triangles | Entities | Materials | Textures | Memory |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Spawn (30, 1, 8) | _tbd (on-device run pending)_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ |
| Corridor (32, 1, 32) | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ |
| Crypt (50, 1, 40) | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ |
