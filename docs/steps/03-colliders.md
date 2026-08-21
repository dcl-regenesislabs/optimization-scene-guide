# Step 3 — right-size colliders

Fixes anti-pattern #2 from step 0: **senseless colliders**. The baseline set `visibleMeshesCollisionMask: 3` and `invisibleMeshesCollisionMask: 3` on **every** placement, turning the 119k-triangle tomb set and 113k-triangle clutter set into full-resolution physics bodies and registering hidden `_collider` helper meshes twice.

## What changed

- `src/dungeon/spawner.ts` now assigns collision masks per role: architecture gets physics colliders, pointer-enabled props get pointer colliders, decoration gets none.
- Doors and hoard cubes are updated to skip unnecessary masks.
- No asset files change; static numbers are unchanged from step 2.

## Numbers

### Static (`docs/asset-report.md`)

| Metric | Value |
| --- | --- |
| GLB files | 44 |
| Size on disk | 82 MB |
| Triangles (one instance per file) | 319,104 |
| Materials | 110 |
| Texture images | 105 |
| Estimated GPU texture memory | 1006.1 MB |

### Live (performance panel, `docs/MEASURING.md`)

| Vantage point | FPS | Draw calls | Triangles | Entities | Materials | Textures | Memory |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Spawn (30, 1, 8) | _tbd (on-device run pending)_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ |
| Corridor (32, 1, 32) | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ |
| Crypt (50, 1, 40) | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ |
