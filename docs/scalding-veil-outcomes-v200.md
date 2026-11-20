# Scalding Veil outcomes

Scalding Veil pairs Flame Arc and Water Wall. Select at least one enemy to anchor the band. Full steam affects every enemy in the band. The queue explains the target scope and possible ally aim interference. It warns when selected Slick Ground is projected to expire before the handoff, and shows the remaining release and cost if the source is lost.

| Outcome | Coverage | Exposure and aim | Chakra and Drill |
| --- | --- | --- | --- |
| Full steam | Two nominal turns | Scalds every enemy in the band on creation and at most once per own turn. The first positive scald can inflict Burn I. Both sides can take a 15-point penalty on cross-band visual shots. The caster’s opponents inside also lose 25 Precision. | Both components spend their quoted costs. A qualifying campaign encounter awards +2 Drill. |
| Partial steam | One nominal turn | Cross-band visual aim drops 10 points if the caster’s opponent is the endpoint inside the band. Those opponents lose 15 Precision. Zero scald or Burn. | Both components spend their quoted costs. The partial release earns zero Drill. |
| Selected Slick Ground expires | Reduced Flame Arc can hit the remaining selected targets. | The ordinary Fire attack resolves at reduced power. There is no steam or Precision penalty. | If Flame Arc primed, only its already-paid Chakra is spent. If Water Wall primed, its Chakra was already spent and the second ninja pays for Flame Arc. The fallback earns zero Drill. |

Allies take zero scald damage. Same-band shots, area attacks, and sensor detection bypass steam’s sight penalty. Enemy Precision loss still applies to affected attacks while the shooter is inside. When both penalties apply, only the larger one counts. Steam changes aim, and targets remain selectable. A confirmed water source reduces the base Water Wall cost from 16 to 10 Chakra before character adjustments. A selected field that expires cannot add a dry surcharge. If the field expires and all committed targets become unavailable, completion is blocked. Cancel to release the hold and keep the partner’s turn. The primer’s payment is retained.

In the controlled three-enemy comparison, full steam scalded each enemy for 14 HP, including the unselected third target. A later exposure on a new turn dealt another 14 HP to a lingering enemy. Burn I applied in the dry test. Wet prevented Burn I with active Slick Ground. Partial steam dealt zero damage. With lost water, reduced Flame Arc dealt 19 HP to each of the two selected enemies. The test lineup’s Fire cost was 10 Chakra. The Water Wall cost was 16 dry and 10 with a live source. The lost-water Fire-first release spent 10 Fire Chakra and kept all 10 held Water Chakra unspent.

The timeline regression covers natural clock expiry, checkpoint serialization, a surviving Fire release, and the case where both the field and every marked target are gone. A focused fixture checks full and partial cover, same-band and sensor counterplay, and exposure receipts. The production build and full regression suite passed.

Next, compare Thunder Current and Mudslide Shift in live missions, including shared water, ally risk, expiry timing, and Drill.
