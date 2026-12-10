# Field First Aid · Creekside Station and Squad Rail

The selected A2 design is integrated in the Field First Aid stop on both branching missions. The shelter and squad condition roster sit beside the three care options. Switching a role shows the deployed characters in an inline portrait rail. Each card shows HP, condition and whether that shinobi can take the role. The forecast follows the selected pair. Choose **Preview result** to see the projected squad condition and costs. You can return to the assignment screen or confirm the treatment to spend supplies and save the result.

## Portraits and interface art

Each of the nine Genin appearances and the hooded player Jōnin has full-health, hurt and knocked-out portraits. The face follows field HP and the character’s saved appearance. A living character with missing HP uses the hurt portrait. Zero HP uses the KO portrait and prevents ordinary field care. Recorded battle wounds remain a separate cue. The compact role symbols and jade underline identify the active assignment. Open **Portrait states** beside Squad condition to compare the three appearances for each deployed shinobi. Treatment cards keep the three approved illustrations.

## Playtest

Open the disposable Silverleaf Stream stop at stage 2. It uses the same component and resolver as a campaign. Reloading restarts the sample.

- [A2 bandage setup shown in the approved concept](https://dawn-village-playtest.vercel.app/?preview=mission-preparation&step=route&activity=aid&care=bandage)
- [Healing Palm with the healer rail open](https://dawn-village-playtest.vercel.app/?preview=mission-preparation&step=route&activity=aid&care=medical&v=249)
- [Supervised learning](https://dawn-village-playtest.vercel.app/?preview=mission-preparation&step=route&activity=aid&care=learn&v=249)
- [Show a knocked-out squadmate](https://dawn-village-playtest.vercel.app/?preview=mission-preparation&step=route&activity=aid&state=ko&v=249)

| Action | Example at Silverleaf |
| --- | --- |
| Clean and dress the wound | Sumi spends one First Aid Kit. Akira goes from 114 to 143 HP and switches to his healthy portrait. |
| Practice Healing Palm | Sumi spends 10 chakra. Akira goes from 114 to 134 HP and keeps his hurt portrait. |
| Learn Healing Palm | With Rin tutoring, Yuzu goes from 50% to 75% learning. Each spends 4 chakra and gains 3 fatigue. HP stays the same. |

The [Drive release archive](https://drive.google.com/drive/folders/1YBtS_fjJAz3s3XheqAcMLIqnm5dBLjLv) holds the selected concept, source artwork, in-game comparison, test results and deployment record. The [approved A2 reference](https://github.com/slickgame/dawn-village/blob/3f299062683fa89db0df2b2bebef1e2d802a4b56/public/design-reviews/field-first-aid/portraits/screenshots/A2-Squad-Rail.webp) is preserved with the original concept selector work.

## Concept comparison

The approved desktop screenshot contains a 1912 × 944 game viewport. The in-game comparison uses that viewport and the same bandage, helper and patient. The creekside painting and all four character portraits are the original concept assets. The playable screen retains its mission menu in the top right.

The result preview uses the campaign forecast. Returning to setup restores the current squad display. Confirming once writes the treatment receipt. Browser checks covered all three treatments, a saved campaign reload, knocked-out eligibility, keyboard and double-click handling, and the portrait gallery.

## Earlier release verification

Playable source [ba54c816](https://github.com/slickgame/dawn-village/commit/ba54c816d9e0dc01c9f8cac5d62fe3756c7f59a0) passed the Vercel Git LFS check and the 532-module build. The public playtest served the same JavaScript and CSS as the immutable release. All 77 mission-route and nine treatment/save checks passed. Browser checks covered both the disposable stop and reopening a saved campaign receipt, including resource costs being charged once. The 1560×900 setup was compared with the approved A2 reference. Additional checks covered desktop layouts at 1440×900 and 1280×800 and phone layouts at 390 and 320 pixels wide.

Two older throwing and tool-progression checks also failed on the preceding source, 50219ba9, with the same results. The [Drive verification record](https://drive.google.com/drive/folders/1YBtS_fjJAz3s3XheqAcMLIqnm5dBLjLv) preserves the release evidence.

## Next visual review

Present three desktop concepts for the paired treasure chest and loose-key stops, **A Cache for Passing Shinobi** and **Among the Discarded Supplies**. Reuse the six canonical bronze, silver and gold illustrations. Show how many matching keys are on the shared key ring, which shinobi opens the chest and who packs the contents. Keep draft PR #38 unmerged.
