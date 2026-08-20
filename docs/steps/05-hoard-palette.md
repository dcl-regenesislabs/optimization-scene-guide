# Step 5 — shared hoard material palette

Fixes anti-pattern #6 from step 0: **material spam**. The baseline trophy mosaics and treasure heaps were plain cubes where **every cube authored its own unique PBR material** — 624 unique materials across four throne rooms, against the ~120-material guideline for a 64-parcel scene. Every cube also carried a pointless physics + pointer collider.

## What changed

- Rewrote `src/dungeon/hoard.ts` to reuse a small shared palette across all mosaic and treasure-heap cubes.
- Unique material count drops from 624 to ~13.
- Asset file counts are unchanged; the savings are in runtime materials and colliders.

## Numbers

### Static (`docs/asset-report.md`)

| Metric | Value |
| --- | --- |
| GLB files | 44 |
| Size on disk | 49 MB |
| Triangles (one instance per file) | 319,104 |
| Materials | 110 |
| Texture images | 89 |
| Estimated GPU texture memory | 471.8 MB |

### Live (performance panel, `docs/MEASURING.md`)

| Vantage point | FPS | Draw calls | Triangles | Entities | Materials | Textures | Memory |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Spawn (30, 1, 8) | _tbd (on-device run pending)_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ |
| Corridor (32, 1, 32) | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ |
| Crypt (50, 1, 40) | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ | _tbd_ |
