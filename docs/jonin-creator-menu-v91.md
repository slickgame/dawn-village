# Jōnin creator v91 — specialty and starting-technique selection map

Date: October 4, 2026. Basis: `d31f6f305e52745f82d5971365980f2f63217ea3`.

**Content milestone, not a runtime release.** The user requested a return to Jōnin creation, specialties and selectable techniques instead of prolonged summon validation. This document turns the existing source pools into concrete menus. It does not claim that all listed techniques are already connected to the in-game selector or combat engine, and does not change gameplay code, source workbook rules, prices, artwork, saves or acquisition gates.

The comprehensive menu and source-ID index are saved in Dawn Village - Game Planning:
- [Full menu](https://drive.google.com/file/d/1EQ0f6NyTeyUsFBWPiXC_-XHIIkGDql6p/view)
- [Structured source index](https://drive.google.com/file/d/1POh5oknrb-qSODw7-QC_0PplL_5kQUgf/view)

The index retains each source ID, exact name, branch, rank and creation flag. It deliberately does not guess runtime IDs or invent missing effects/prerequisites. Its 166 source entries include **141 paid creation candidates**: Medical 19, Sensory 19, Sealing 23, Ninja Tools 60, named Summoning 20. The other entries are four explicit Medical/Sensory foundations and 21 later/restricted rows. These are catalogue counts, not implemented-move or passing-test counts.

## Screen structure and existing rules

Preserve the five approved steps: Identity & Attributes → Disciplines & Specialty → Chakra Nature → Starting Techniques → Final Review. No Leadership, Combat Doctrine or Mentor Style selectors.

Primary and Secondary Discipline are distinct choices among Ninjutsu, Taijutsu and Genjutsu. Choose one specialty, plus the applicable nature and equipment/contract setup. Recommended browsing tabs: **All Eligible | Primary | Secondary | Nature | Specialty**. Within Specialty, use the existing branch labels as filters, not new permanent subclasses. In particular, do not force a Sealing subspecialty selection.

Separate **Included Foundations**, **Purchased Techniques**, and **Later Training / Restricted**. Preserve the working **14 TP / seven purchased techniques** baseline: D 1, C 2, B 3, A 5; S unavailable. Fundamentals, ordinary attacks, Guard and movement do not consume identity-technique purchases. These prices remain working values, not a new permanent balance approval.

Retain the creation framework's eligible D–A Primary, D–B Secondary, and nature D/C baseline access; Secondary Ninjutsu extends the nature track through B, Primary Ninjutsu through A where available. A specialist technique has its own specialty/proficiency prerequisites: do not reject it merely because its access-channel string is not literally `Primary`.

Each card needs actual rank, TP, Chakra, hand signs, cooldown, targeting, effect and prerequisite/gear/contract information. Ineligible techniques can be inspected with a reason, but not bought. Planned-only functionality must not be represented as an enabled purchase.

## Medical Arts

**Included:** Healing Palm and Emergency Stabilization, the two explicitly free foundations in the current Medical Simple Pool. Diagnostic competence discussed in broader Medical planning is not silently turned into a third priced/free spell absent from that pool. The framework's suggested additional Medical choices are not two newly invented free purchases or a new mandatory validation rule.

| Rank / TP | Starting purchases |
| --- | --- |
| D / 1 | Burn Treatment; Nerve Release; Clear Sight; Chakra Stimulus |
| C / 2 | Restorative Palm; Pain Suppression; Adrenal Push; Nerve Tap; Precision Palm; Field Extraction |
| B / 3 | Cellular Mend; Chakra Scalpel; Combat Stimulant; Trauma Guard; Purifying Pulse; Triage Pulse |
| A / 5 | Regenerative Surge; Recovery Wave; Battle Stimulant |

Browse Healing / Combat Medicine / Toxins using the source branches. Nerve Tap and Precision Palm require Medical plus Taijutsu 35; Chakra Scalpel requires Medical plus Taijutsu 45. Recovery Wave and Battle Stimulant require Medical Arts 65+. Preserve Healing Palm → Restorative Palm → Cellular Mend → Regenerative Surge prerequisites.

Healing Palm's current planned package is 10 Chakra, 3 signs, cooldown 1, base healing 20; combat self-healing uses 80% of final healing. Emergency Stabilization costs 5 Chakra and 2 signs, pauses deterioration, and leaves its 0-HP recipient incapacitated. It is not revival. Chakra Stimulus is 6 Chakra, zero signs, cooldown 2 and immediate 15% gauge advance. Do not silently replace these planned packages with similarly named legacy runtime values.

**Later / restricted:** Antidote Infusion; Critical Trauma Stabilization; Disruptive Scalpel; Restoration Field; Life-Sustaining Network; Cellular Renewal. Keep their material, mastery, cross-specialty and endgame requirements.

**Specific content gap:** Toxins has Purifying Pulse as a starting B option, but this source does not supply a full D/C offensive-poison starter package. Do not invent poisons, free stock or prices and mark them approved.

## Sensory Arts

**Included:** Basic Chakra Sense and Analyze. Browsing branches: Detection & Tracking / Tactical Relay / Hunter & Stealth.

| Rank / TP | Starting purchases |
| --- | --- |
| D / 1 | Chakra Pulse; Target Callout; Threat Read; Chakra Suppression; Signature Focus; Route Callout |
| C / 2 | Opening Call; Threat Relay; Blindspot Entry; Signature Pursuit; Concealment Veil |
| B / 3 | Combat Relay; Cast Read; Predicted Counter; Tactical Advance; Hunter's Lock |
| A / 5 | Battlefield Sense; Coordinated Opening; Wide Signature Sweep |

Preserve Threat Read → Threat Relay; Target Callout → Combat Relay → Tactical Advance; Signature Focus → Signature Pursuit → Hunter's Lock. Blindspot Entry and Concealment Veil require Chakra Suppression. The A choices require their named predecessors plus Sensory Arts 65+.

Basic Chakra Sense shares successful detection with the squad, not unlimited secret knowledge. Analyze's planned next-attack bonus is +10 percentage points Critical Hit Chance; Target Callout instead gives +10 Accuracy. These are distinct roles. Preserve Detected versus Revealed and Hidden's normal break conditions.

**Later / restricted:** Shadow Clone Relay; Silent Hunt; Weakpoint Network; Long-Range Signature Sweep; Ghost Hunt; All-Field Perception; Living Battlefield Network. Do not turn Silent Hunt or Ghost Hunt into creator purchases because their names exist in the database.

## Sealing Arts

**Included:** Basic Fuinjutsu literacy. That does not grant all D seals free. No required extra subspecialty selector.

| Rank / TP | Starting purchases |
| --- | --- |
| D / 1 | Storage Seal; Minor Barrier Seal; Hindering Seal; Disrupting Seal; Dulling Seal; Fortifying Seal; Chakra Drag Seal; Repulsion Seal; Chakra Reserve Seal; Attraction Seal; Anchoring Seal |
| C / 2 | Expanded Storage Seal; Barrier Seal; Binding Seal; Chakra Friction Seal; Weakening Seal |
| B / 3 | Chakra Suppression Seal; Element Dampening Seal; Seal Break |
| A / 5 | Grand Storage Seal; Barrier Array; Lockdown Array; Chakra Lock Seal |

Browse Storage & Resources / Barriers & Protection / Control & Debuffs / Anti-Jutsu & Counter-Sealing as presentation groupings of the source branches. These are not compulsory character-build locks or newly authored skills.

Preserve Storage → Expanded → Grand Storage; Minor Barrier → Barrier; Chakra Drag → Friction → Suppression → Lock; Dulling → Weakening. Element Dampening requires Barrier Seal and elemental theory; Barrier Array requires Barrier Seal and advanced Sealing; Lockdown requires Binding and advanced Sealing. Seal Break requires advanced Sealing and an eligible known/visible effect.

The source describes replacement relationships. Do not create stacked storage bonuses, erase learning history or invent TP rebates when implementing them. Use the established creator purchase/upgrade policy and disclose any still-unresolved cost handling. Storage percentages are +20/+40/+60; Minor Barrier is 18, Barrier Seal is 32; the squad Barrier Array is a separate A capstone. Chakra Reserve stores the user's own Chakra, not free resources. Sealing keeps its own resistance model.

**Later / restricted:** Grand Containment Seal (S).

## Ninja Tools

Choose 1–2 Priority Weapons. The matching ordinary equipment/training is setup; advanced maneuvers are paid. Weapon branches retain their conditional creator eligibility and individual prerequisites. Shared Fieldcraft and Arsenal Scrolls retain actual material/preparation requirements.

| Group | D / 1 TP | C / 2 TP | B / 3 TP | A / 5 TP |
| --- | --- | --- | --- | --- |
| Shared Fieldcraft | Weapon Feint; Smoke Screen; Caltrop Scatter | Quick Swap; Flash Bomb Burst; Smoke Withdrawal | Layered Trapline | Kill Zone |
| Shuriken | Shuriken Volley; Shuriken Fan | Ricochet Shuriken; Crossfire Pattern | Shuriken Storm | Projectile Multiplication Technique |
| Senbon | Precision Needle | Senbon Barrage; Nerve Strike | Precision Point Cascade | Eight-Point Suppression |
| Kunai | Kunai Rush; Deflecting Kunai | Explosive Tag Kunai; Wire-Anchored Throw | Counter Throw | Adaptive Kunai Form |
| Staff | Staff Jab | Staff Sweep; Levering Disarm | Vaulting Counter; Interception Thrust | Iron Circle |
| Sword | Sword Quickdraw | Crosscut; Deflecting Guard | Quickdraw Counter; Guard Break Cleave | Iaido Finisher |
| Chain & Sickle | Chain Lash; Reaping Cut | Ankle Snare; Hooking Reap | Weapon Catch; Drag and Reap | Reaping Lock |
| War Fan | Fan Strike; Deflecting Fan | Repelling Gust; Wind Screen | Wind Conduit; Cutting Gale Fan | Tempest Fan |
| Chakra Blades | Chakra Edge | Extended Edge; Twin Chakra Rush | Piercing Chakra Slash | Resonant Sever |
| Arsenal Scrolls | Storage Draw | Scatter Release | Weapon Rain | Twin Scroll Arsenal |

War Fan retains the creator's Wind requirement. Keep each named prerequisite; do not guess projectile-multiplication or Chakra Blade eligibility from the name. A purchase is knowledge, not an infinite supply of tags, smoke, caltrops, wire or stored weapons. Explosive/material moves need real paid carried supplies.

**Later / restricted:** Grand Arsenal Release (S). The table is the current authored Simple Pool, not a deletion of additional weapon families planned elsewhere. Nunchaku, Tonfa, Dagger, Claws, Bow and Crossbow do not have completed starting lines in this pool. Their future lines and the broader Chain versus Chain & Sickle distinction are not silently resolved here.

## Summoning

Choose one established Frog, Snake, Slug, Monkey or Dog contract; contract setup itself costs no TP. Purchase named calls only within that family. Never substitute the obsolete generic Scout/Guardian/Striker packages.

| Contract | D / 1 TP | C / 2 TP | B / 3 TP | A / 5 TP | Later / restricted |
| --- | --- | --- | --- | --- | --- |
| Frog | Mito | Gamae | Numako | Buntao | Uru (A); Daigoro (S) |
| Snake | Nagi | Seki | Moro | Renga | Sairen (A) |
| Slug | Mitsu | Yura | Nuri | Kanna | Miyo (A) |
| Monkey | Kobu | Roku | Gaku | Tetsu | Hakuzen (A) |
| Dog | Maro | Rinbo | Kageo | Gento | Sengo (A) |

Creator eligibility comes from the rebuilt named roster, not proof that every B/A creature kit is implemented. Reuse the existing D/C kit work. Finalization must write the actual known-summon data consumed by the game. Buying Gamae is learning his call, not permanently deploying him, granting his moves to the Jōnin or creating extra active slots. Existing owner call costs, creature resources and the one-active-summon-per-owner rule remain.

## Generalist

No new hidden spell family. Show the ordinary Primary / Secondary / Nature pools plus **Flex 0/2 · Flex TP 0/4**. Only genuinely eligible off-specialty D/C purchases qualify; they count inside the same 14 TP and seven-purchase limits. Rank alone does not grant Flex access, and Flex does not waive prerequisites, equipment, affinity, contracts, clan/bloodline or restricted-access rules. No B/A specialist purchases through Flex.

## Puppetry — unfinished content, not silently removed

Puppetry is planned, but the reviewed sources do not give a finalized creator package: starting puppet, included control foundations, paid D/C/B/A repertoire, equipment rules and runtime connection remain to be authored. Do not invent an approved puppet, prices, a free second actor or an endgame/human-puppet start. Record this specific content gap while connecting the existing specialist pools; do not claim all specialties are finished.

## Repertoire examples

These are content-planning examples, not current in-game build tests. All listed prerequisites are purchased at their working costs; no discount or extra free choice is assumed. Actual skill eligibility still applies.

**Healing specialist — 14 TP / seven purchases.** Free Healing Palm and Emergency Stabilization. Buy Restorative Palm (2), Cellular Mend (3), Regenerative Surge (5), Burn Treatment (1), Nerve Release (1), Chakra Stimulus (1), Clear Sight (1). This demonstrates an A signature without losing basic treatments.

**Tactical sensor — 13 TP / seven purchases.** Free Basic Chakra Sense and Analyze. Buy Chakra Pulse (1), Target Callout (1), Threat Read (1), Opening Call (2), Threat Relay (2), Combat Relay (3), Cast Read (3). An A technique is not mandatory; the unused point does not create an eighth purchase slot.

These examples are not automatically applied to the user's character.

## Next implementation work and limits

This pass delivers the concrete specialist menu and source-ID inventory, not another testing plan. Connect the existing named D/C summon purchases and finalizer data, then Medical foundations and existing paid techniques. Use these real lists for Sensory/Sealing connections instead of repeating their design. Reconcile actual runtime IDs and implement missing behavior rather than exposing dead entries. The Primary/Secondary and elemental catalogues still need their own current-ID/alias connection pass against the Starting Eligibility Matrix; this document does not claim every legacy elemental or Genjutsu alias has been reconciled.

Keep checks proportionate: eligibility, TP, prerequisite/equipment/contract changes and the finalized saved repertoire. Do not make deferred summon screenshots, Actions startup debugging or long SUM-SIM comparisons the prerequisite for this creator content. Preserve their real unresolved status and all existing evidence. Do not delete tests to fabricate success. PR #38 remains draft and unmerged; preserve full tree, approved art and concurrent work.

## Source map

Read live during this pass:
- [02 - Jutsu & Moves Database](https://docs.google.com/spreadsheets/d/1GGhfbDhGUc7GDM_yEaE5FJYZsGfOtkZhPOpxJilsWe0/edit): Medical Simple Pool A1:T36; Sensory Simple Pool A1:T38; Fuinjutsu Simple Pool A1:T34; Ninja Tools Simple Pool A1:T68. Only populated entries were transcribed.
- [13 - Jonin Creation & Starting Technique Framework](https://docs.google.com/document/d/1ae__YkRl-uY_3BdOfOWYHoOuFXB1lkyfAIngN8M0rzc/edit): five steps, working TP/count, disciplines/nature, weapon setup and Generalist scope.
- [12 - Medical Arts & Treatment Framework](https://docs.google.com/document/d/1bVlWiNKJgqkbOI9tZD3CDCqFbGKn2IVyPoC0VLfQFfI/edit): medical foundation/repertoire context.
- `src/joninCreation.js`, `src/gameData.js`: existing creator and gaps, not evidence the bigger pool is already functional.
- `src/summoningCore.js` and Summoning Rebuild: named roster and progression-only flags.

All new organization is a menu recommendation. Source creation flags, skill requirements and later-only restrictions remain authoritative; no original workbook row was changed or newly marked approved.
