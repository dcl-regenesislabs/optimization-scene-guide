#!/bin/bash
source "$(dirname "$0")/../lib.sh"

checkout_and_build pr/08-visibility-culling
launch_phone

shots "V2 — GEOMETRY + CULLING (merge shells + per-frame + visibility)" "
  Covers PRs 6-8: one merged GLB per room, no per-frame garbage,
  room-based visibility culling.

  1. Corridor center (32,1,32): draw calls + triangles vs V0/V1 —
     the big drop (rooms behind walls no longer render).
  2. Walk the loop: watch entity/draw-call counts change as you
     cross rooms (culling follows you, 4 Hz).
  3. Stand in the vault and crypt: hidden hero props no longer
     render through walls — panel numbers prove it.
  4. Everything should look IDENTICAL to V0 while walking."
