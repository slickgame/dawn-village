# Mobile battle and debrief concept

This is an approval prototype for Lantern Road Patrol on a phone. The interactive mock uses sample data and lives at `public/review/mobile-v192/index.html`. [Open the concept](https://dawn-village-playtest.vercel.app/review/mobile-v192/index.html)

The v191 check measured 1,258 CSS pixels between the selected enemy and Confirm Action. The proposed screen gives the targets and the confirmation their own visible space and keeps the confirmation button at least 44 CSS pixels tall. The roadblock fixture uses Sena Noren's Straight Punch on Hired Shinobi for a preview of 26–33 damage, a 98% hit chance, and 0 Chakra.

| Try in the mock | What to check |
| --- | --- |
| Tap Hired Shinobi, tap again, and then confirm | The outline, enemy name, and preview agree. Only Confirm Action commits the example move. The resolving state locks inputs. |
| Reset, then choose Guard | The dock labels the target as Self and points to Sena. Select Straight Punch again from Moves to return to target selection. |
| Open Full Order | Now is Sena and Next is False Sound. The list identifies False Sound as a cast resolution, followed by Jalen's turn. |
| Open Debrief, then File Mission Report | The sample changes from Ready to file to Success, 350 ryō, and a per-ninja gains summary with Lena's +0.5 Vitality. The filed report is still present when switching screens. |

## Implementation after approval

1. Connect the mobile battlefield, move picker and dock to the existing combat state. Changes to the selected move or target preview the action. Explicit confirmation retains the existing cast interruption warning and settlement rules. Show the disabled state when no valid target exists or resolution is underway. Keep the selected target and confirm button visible together at 390 × 844, and account for the phone safe area.
2. Read Now and Next from the chronological timeline. Distinguish a turn from a committed cast, and distinguish projected cast previews from committed events. Include queued fusion hints when relevant in the Full Order sheet.
3. Put filed gains near the outcome and carry the per-ninja breakdown from the report receipt. Before filing, show Ready to file. Reopening the same report should display the existing award.

Run the v191 touch replay against the working integration, including Guard, combat reload and reopening the report. The prototype itself runs offline with its bundled art and performs no game writes.

## Art used in this concept

The woodland background, Scout sprite, and roster portraits are compact derivatives of the existing playtest art. Hired Shinobi is represented here by the existing Roadside Trickster sprite as a stand-in for the production silhouette. The canonical art files keep their existing paths and LFS storage. The public source paths are listed in the prototype's art directory.
