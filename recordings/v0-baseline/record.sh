#!/bin/bash
source "$(dirname "$0")/../lib.sh"

checkout_and_build step-0
launch_phone

shots "V0 — BASELINE (step-0): the unoptimized dungeon" "
  1. Note load time (phone opens scene → torches animating).
  2. Spawn (30,1,8): stats panel — record FPS / draw calls / tris /
     entities / materials / textures / memory.
  3. Walk the full loop slowly: entrance → guard room → prison →
     corridor → library → armory → vault → crypt → boss chamber.
  4. Corridor center (32,1,32) facing the grand arches: panel again
     (worst frustum — everything renders through walls).
  5. Inside the crypt (50,1,40) facing the tombs: panel again.
  6. Click/tap decorative props (bones, swords) — they give pointer
     feedback here (fixed in PR 3, useful contrast for V1)."
