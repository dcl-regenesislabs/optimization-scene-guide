# Step 4 — optimize GLBs

Fixes anti-pattern #4 from step 0: **oversized textures**. The baseline upscaled textures to 1024–4096², and the `worsen.mjs` script unwelded/dequantized geometry. Anything above 1024² is pure waste because the production asset-bundle converter caps at 1024.

## What changed

- Ran gltf-transform resize/weld/quantize/dedup across the model set.
- Resized textures to the 1024² cap and re-shared them across materials.
- Shrunk disk size from 82 MB to 49 MB and GPU texture memory from ~1.0 GB to ~472 MB.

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
