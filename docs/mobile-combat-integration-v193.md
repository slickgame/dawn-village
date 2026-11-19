# Mobile combat and mission debrief

The v192 concept now runs in the game. On phone-width screens the selected fighter and an explicit **Confirm Action** control stay visible together while targeting on the battlefield. Tapping a fighter or a move previews the choice. The confirmation dock shows the selected move and target, and uses **Self** for Guard and other self-targeted actions.

| Part of the integration | Behavior |
| --- | --- |
| Target confirmation | Fight, Items, and Tactics use the same confirmation control. Existing action availability, target checks, Chakra and inventory spending, and casting warnings still govern commitment. |
| Turn order | **Now** and **Next** use the engine's event order. The Full Order dialog labels committed casts and projected casts and shows queued combination hints when present. |
| Combat resume | The checkpoint restores the existing current fighter, pending casts, HP, Chakra, and Vitality evidence. |
| Mission filing | **Ready to file** precedes the report. The filed outcome, payout, and stored attribute gains appear together in the mobile receipt. Expanded gain details show the stored before and after values. |

Phone combat uses the existing 500px breakpoint. The debrief uses the existing 760px report breakpoint. The mobile **Moves** and **Battlefield** controls link the real command picker and target cards. The battle and debrief use the existing game art and reports.

## Verification

Run the campaign regression suite with `node --test $(cat v190-test-manifest.txt)`. The mobile replay is in `scripts/visual-review/mobile-patrol.mjs`. It starts a fresh squad, clears the lookout and roadblock, checks repeat-tap previews and one explicit commitment, resumes the roadblock fight after Guard, and files and reopens the report. The roadblock timeline places False Sound after Sena Noren. The report files once with Success, 350 ryō and Lena Mizori's Vitality +0.5.

Use `DAWN_MOBILE_WIDTH=320 DAWN_MOBILE_HEIGHT=640` to replay the narrow phone viewport. Physical phone testing remains pending.
