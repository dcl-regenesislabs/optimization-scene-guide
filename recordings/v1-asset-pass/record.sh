#!/bin/bash
source "$(dirname "$0")/../lib.sh"

checkout_and_build pr/05-hoard-palette
launch_phone

shots "V1 — ASSET PASS (dedup + colliders + textures + palette)" "
  Covers PRs 2-5: dedup GLBs, per-role colliders, gltf-transform
  optimize, hoard material palette (624 → 13).

  1. Note load time vs V0 (fewer + smaller files).
  2. Same 3 vantage points: spawn (30,1,8), corridor (32,1,32),
     crypt (50,1,40) — panel numbers at each.
  3. Boss chamber: the trophy mosaic + treasure heaps look the SAME
     (that is the point — 13 shared materials, identical look).
  4. Tap decorative props: no pointer feedback anymore.
  5. Walk the loop: doorways passable, colliders feel identical."
