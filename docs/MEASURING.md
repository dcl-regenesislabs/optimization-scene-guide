# Measuring protocol

Every step records the same numbers the same way, so the tables are comparable across commits.

## Setup

```bash
npm run start
```

Wait for the scene to finish loading (torch flames animating), then press **P** to open the
performance panel.

## The three vantage points

Record the panel at each of these, standing still, after the numbers settle:

1. **Spawn** — `(30, 1, 8)`, facing the north doorway (the corridor). This is what every visitor
   sees first.
2. **Corridor center** — `(32, 1, 32)`, facing north toward the grand arches (worst frustum:
   corridor, boss chamber and slices of four rooms).
3. **Inside the crypt** — `(50, 1, 40)`, facing the tomb set (the 119k-triangle hero up close).

## What to record

| Metric | Source |
|---|---|
| FPS | performance panel |
| Draw calls | performance panel |
| Triangles | performance panel |
| Entities | performance panel |
| Materials / Textures | performance panel |
| Memory | performance panel |
| Scene load time | stopwatch from page load to torches animating |
| GLB file count / size on disk | `find assets/Models -name '*.glb' | wc -l` · `du -sh assets/Models` |
| Per-asset detail | `npm run assets:report` → `docs/asset-report.md` |

## Behavior checks (steps that change behavior)

- Walk the full loop: entrance → guard room → prison → corridor → library → armory → vault →
  crypt → boss chamber. Doorways must be passable, colliders must not block walking paths.
- Animated models play their ambience clips (torches flicker, king idles on the throne, ghost
  patrols corridor ↔ boss chamber).
- Collider steps: clicking decoration should stop producing pointer feedback once masks are fixed.
- Streaming steps: enter/exit the crypt twice — contents must appear/disappear without leaking
  entities (watch the entity count in the panel).
