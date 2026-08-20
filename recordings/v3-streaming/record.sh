#!/bin/bash
source "$(dirname "$0")/../lib.sh"

checkout_and_build pr/3-streaming-results
launch_phone

shots "V3 — STREAMING (rooms load/unload on demand) + FINAL" "
  Covers PRs 9-10: TriggerArea-style room streaming, results.

  1. Load time vs V0 — only ~9 of 36 rooms load at start.
  2. Spawn: entity count WAY below V0 (only the visible island is
     resident).
  3. Cross doorways slowly: rooms stream in/out. Leak check: enter
     and exit the crypt twice — entity count returns to the same
     number each time.
  4. Full loop: nothing visually missing, doors still swing.
  5. Closing shot: panel at corridor center — V0 vs V3 side by
     side in the edit."
