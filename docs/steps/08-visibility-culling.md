# Step 8 — room-based visibility culling

Fixes anti-pattern #3 from step 0: **everything loads at once**. The baseline spawned all ~3,200 placements across 36 rooms in `main()`. The engine frustum-culls per object but never occlusion-culls, so enclosed rooms inside the view frustum still rendered.

## What changed

- Added `src/dungeon/culling.ts` and `src/dungeon/room-graph.ts`.
- Rooms outside the current room island are hidden with `VisibilityComponent`.
- Still loads everything up front; this step only stops paying the render cost for distant rooms.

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
