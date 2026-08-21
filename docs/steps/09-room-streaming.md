# Step 9 — stream rooms on demand

Also fixes anti-pattern #3 from step 0: **everything loads at once**. Step 8 only hid distant rooms; this PR actually unloads them and loads them on demand when the player crosses a doorway.

## What changed

- Doorways act as portals: entering or exiting a room spawns or despawns its entities.
- `src/dungeon/culling.ts` and `src/dungeon/rooms.ts` manage room lifetime.
- A follow-up fix ensures ceilings obey the boom-camera rule when a room reloads.
- Initial load and in-memory entity count are now bounded while walking the full loop.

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
