Kiko Game-Ready Asset Pack
==========================

Status
------
- Organized to match the Kohana/Nobu game-ready folder convention.
- 35 verified production assets are included, plus 10 optional alternates.
- Exact duplicate check: none found in the packaged set.
- All production gameplay/reference cutouts except the master character sheet have real alpha transparency; the apparently dark gradients seen in some UI previews are not baked-in opaque backgrounds.

Folders
-------
reference/            Master sheet + side/back/3/4-rear turnaround references.
portraits/            Neutral, confident, happy, focused, angry, injured, exhausted.
battle_front/         Front/side/general gameplay and combat poses.
battle_rear/          Verified rear-camera combat poses with corrected sash placement.
optional_alternates/  Battle-worn variants and superseded legacy rear poses kept for reference.

Canonical design lock
---------------------
- Auburn/red-brown chin-length bob.
- Golden/amber eyes and freckles across the cheeks/nose.
- One small gold hair clip on her right-side hair.
- Navy Dawn Village headband with the sunrise/horizon emblem.
- Mustard sleeveless high-collar tunic with dark trim.
- Navy waist sash; the knot/tails belong on the FRONT. From the rear it must read as a plain wrap.
- Black fitted shorts.
- Brown hip pouch.
- White forearm wraps and the asymmetric wrapped knee/leg detail shown on the master reference.
- Navy open-toe shinobi sandals.

Portrait QA
-----------
- The earlier confident/happy near-duplicate was resolved.
- The canonical confident portrait uses a closed-mouth self-assured smirk, while happy uses an open cheerful smile.

Rear-camera QA
--------------
The verified core rear folder uses the corrected plain-wrap sash for:
- idle
- ninjutsu hand sign
- attack strike
- clean low-HP/exhausted
- clean knocked-down
- clean prone KO-final
- victory

Two older rear poses (hit reaction and weapon leap) still show legacy rear sash tails. They are deliberately kept only in optional_alternates/ and are NOT labeled as canonical production rear sprites. A corrected rear hit reaction and corrected rear dodge would be the only remaining polish assets needed for perfect parity with the most complete character packs.

Implementation note
-------------------
Use battle_rear/ for the current behind-the-party combat camera. Use optional_alternates/ only when specifically desired; legacy-sash files are marked in their filenames and manifest notes.
