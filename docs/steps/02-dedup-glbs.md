# Step 2 — deduplicate GLB assets

Fixes anti-pattern #5 from step 0: **duplicated resources**. The baseline had **179 GLB files, ~136 of them byte-identical copies** (18 torches, 12 floor stones, 12 walls, 10 crates, 10 bookshelves, etc.). The engine caches per src path, so every copy was a separate download, decode, and GPU upload.

## What changed

- Removed duplicate `torch_*.glb`, `floor_stone_*.glb`, `wall_*.glb`, `crate_*.glb`, `bookshelf_*.glb`, and other cloned families.
- Updated layout data so every placement references the single remaining source file.
- 179 files → 44; disk size and GPU memory drop accordingly.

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
