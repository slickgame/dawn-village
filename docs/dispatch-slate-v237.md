# Dispatch Slate — Review & Deploy v237

Approved direction is Concept C, with Concept B's dedicated row for actual sealed supplies. Review & Deploy is the third and final step of Mission Preparation. Its brass frame, lacquer panel, cel-shaded portraits, and painted flourishes maintain continuity with Supply Slate. Three small authored brush marks distinguish ready, caution, and blocked beside explicit text and glyphs.

## Live behavior

- The selected field leader appears with their actual rank and condition. Field cell portraits, HP, Chakra, weapons and ninja tools read the current campaign. The right panel uses the mission objective and the campaign's departure and estimated return days.
- The manifest lists equipped kits and ready consumables by carrier. The separate Sealed Supplies row is omitted entirely when nothing is sealed. If present, it lists only carriers with sealed contents and preserves item quantities, including when the same item is also in a ready pack.
- Keys remain squad-wide and separate. Contracts without custom packing use Standard issue and do not display a simulated pack count or a sealed row.
- Existing departure validation stays authoritative. Valid cautions, such as deployable injuries, independent Genin, or a forecast calendar conflict, do not block departure. An invalid draft already in review shows the reason and cannot deploy.
- Edit Squad, Edit Equipment & Supplies, Release Assignment, and Deploy Squad use the existing gameplay actions. No packing, Chakra, clearance eligibility, mission-routing, or save rule was changed.

## No-save playtest

[Open Review & Deploy](https://dawn-village-playtest.vercel.app/?preview=mission-preparation&step=review). The sample uses four ready supplies on the approved Medicinal Herb Gathering cell. Add `&state=sealed` to see one First Aid Kit sealed alongside the ready kit. Add `&state=caution` to see a deployable injury, or `&state=blocked` to see an actual unavailable-stock plan. The blocked example can be repaired in Equipment & Supplies. In this sample, Deploy Squad validates readiness but does not start a mission or modify a campaign save.

## Next

Walk the real handoff into the active mission and compare three desktop directions for the first route screen. Carry through the objective, field cell and condition while leaving the existing choices and undiscovered outcomes intact.
