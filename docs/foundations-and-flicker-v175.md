# Creator foundations and Body Flicker — v175

This release connects the workbook’s six foundational rows and all three Body Flicker rows to their stable runtime IDs and verifies a legal starting build for each. The foundation entries are free. Kunai Throw is granted by the equipped kit, including in the starting creator preview, and does not become a permanently learned move when the kit is removed.

| Source | Choice | Creator access |
| --- | --- | --- |
| NIN-001/002/003 | Transformation, Clone Technique and Substitution | Free foundation |
| TAI-001 | Straight Strike, the existing Straight Punch command | Free foundation |
| BUK-001 | Kunai Throw | Free while a compatible kit is equipped |
| GEN-016 | Genjutsu Release | Free foundation |
| NIN-004 | Body Flicker Technique | 1 TP and Substitution. Ninjutsu training or Agility 85 and Control 75. |
| NIN-013 | Body Flicker: Feint Step | 2 TP, learned Body Flicker and Ninjutsu training |
| NIN-014 | Body Flicker: Rescue Dash | 2 TP, learned Body Flicker and Strength 70 |

Body Flicker spends one action to reposition and briefly improves evasion and initiative. Feint Step shifts one band with a short evasion and next-attack aim benefit. Rescue Dash extracts a nearby ally, including an eligible downed ally, through legal formation paths. Ally load can reduce range or raise the Chakra cost. Rescue does not restore HP or clear statuses. The Fight controls preview valid destinations and the actual extraction cost. Blocked routes reject before payment. All branches use the existing turn, cooldown and movement hazard rules.

Newly generated, mobile Ninjutsu Genin can receive Body Flicker as one of their normal Academy selections. Existing characters can earn it through recorded Substitution practice, then learn the branches through Body Flicker use. These progression gates and the numerical mobility, carry and evasion rules are working gameplay values. Existing learned labels and IDs are preserved.

Clone Technique now supports placing a decoy on the caster, screening a teammate, or spreading the decoys between both. Substitution can now wait for a Critical or Heavy hit. Genjutsu Release now has a partial-success result against the first detected illusion and retains the existing ally support. The full outside-combat disguise editor, Substitution’s manual prompt and reposition, explicit selection among multiple detected illusions, and later Shadow Clone branches remain separately tracked. Working foundation numbers outside the new behavior remain at their prior game tuning.

## Verification

21 new tests pass. The selected regression suite has 1,516 passes and the same three baseline failures. The Fight movement controls compile and render with engine data. A fresh browser campaign remains unverified.

## Canonical audit and next batch

The live Starting Eligibility Matrix contains 223 source rows and 193 eligible starting rows. Of those eligible rows, 130 have exact source IDs and legal build witnesses. Another 23 have possible aliases and 40 have no direct match. A source identity and legal build establish availability. Effect parity, mission and save behavior, and device checks have separate evidence requirements.

Next, reconcile the **29 open Taijutsu and Bukijutsu rows** together. Check likely aliases such as Low Sweep and existing weapon actions before adding a duplicate. Implement genuinely missing moves in verified prerequisite groups. Then work through the remaining element, Genjutsu, Medical and general Ninjutsu rows, close retained integrations, and verify the creator on desktop and mobile before visual redesign.
