# Numako — v149

Parentb88c586c567c8d0d433107fc2a4fa6ed82bc415a;branch feature/mission-routes-v33;PR38 DRAFT/UNMERGED. No merge/force-push;full remote tree/LFS preserved.

Live source:Summoning Rebuild A66:F112 in planning workbook;frog-source-v149.json includes Numako,Buntao and restricted Uru context. Numako is SUM-003,creator-eligible B3 call16Chakra/5signs;90HP/30Chakra,Medium tempo×.70. Separate named summon,not an upgrade to Mito/Gamae. Creature stats remain existing authored values,not copied from owner. Selecting the call unlocks no free deployment. One active contracted summon,mission resource persistence and defeat rules remain.

## Implemented kit

- Water Spray:3 Numako Chakra,CD1,Power6/Accuracy84,select up to2 enemies in one band;landed Water applies shared Wet. No Push. Miss/Substitution no Wet;landed barrier-absorbed Water follows shared Wet behavior.
- Oil Slick:4 Numako Chakra;choose side and band. Lasts2 subsequent Numako own turns. Stationary occupants receive no automatic debuff/damage/Burn. Voluntary Formation Shift crossing into/out adds10 recovery per affected boundary,including ordinary Contact auto-advance. Both sides use the same rule.
- First damaging Fire technique landing on an oiled occupant gains15% final Fire damage against oiled occupants,then consumes the slick. All selected oiled recipients in that one technique receive the bonus. Miss/Substitution preserves oil;fully absorbed landed Fire consumes it with zero HP damage. Bonuses do not stack from overlapping oil. Fire from either side can benefit. Existing Wet/Fire,Guard,barriers and shared Burn behavior still resolve.
- Tongue Bump:zero Chakra,Ranged,Power5/Accuracy82,no rider.
- Amphibious Leap passive is assigned consistently with existing Mito/Gamae;see retained terrain-adapter limit below.

Target commitments and Oil side/band are saved for delayed execution;Chakra pays once. Previews include Oil without consuming it. Oil is stored in summon encounter flags;normal saved battle/ledger reconstruction retains field and own resource state. Creator Frog3/4 and overall11/20 eligible named summon kits mapped. Buntao and restricted Uru/Daigoro are NOT unlocked by this change.

## Working choices and retained integrations

Oil cooldown0 and all three animal action signs0 are working defaults where this source section gives no count. Existing creature attributes/proficiencies and shared combat coefficients remain working calibration values. Per-boundary friction means crossing through an oily middle band over two boundaries adds20;one boundary with oil on either/both endpoints adds10,not20. Recasting replaces Numako's prior slick;no stacking multiplier. These are explicit implementation policies,not newly locked source rules.

Current field ownership uses Numako's saved encounter flag and own-turn clock. Oil is active only while living Numako is present. Dismissal/KO terrain independence,field continuation during absence/re-call,encounter-field ownership cleanup and post-owner removal lifetime remain OPEN alongside prior physical-field persistence work. Do not claim universal persistent terrain completion. Fields reset through existing encounter lifecycle,not a permanent mission terrain edit.

Only ordinary voluntary Formation Shift and Contact auto-advance use the Oil recovery hook. Custom free transport,summon/puppet movement and mission terrain adapters require explicit reconciliation. Forced movement receives no Oil recovery. Amphibious Leap is the existing passive identity;authored minor water/mud/obstacle route checks remain OPEN where no terrain substrate exists. Oil Fire integration covers normal damaging Fire techniques in the shared resolver;item/environment/trap Fire and proposed combo prompts remain OPEN. No unfinished integration has been removed.

## Verification

17 focused tests cover call/creator gates,authored actor resources,complete commands,Water targeting/Wet/payment,Oil duration/movement/Fire/defenses/area effects,preview purity,saved ledger and delayed commitment,no autogrants and one-active limit. Selected regression result recorded in handoff/delivery after run. One functional JSX field-selector extension;local JSX/full build unavailable;exact-commit Vercel status checked separately. No fresh live campaign;prior automatic approval save-overwrite rejection remains binding.

## Next

Buntao SUM-004:Great Leap Transport,Landing Crash,Heavy Body Slam and Great Frog Leap,as one coherent transport/disruption batch. Then eligible Snake/Slug/Monkey/Dog B/A kits,remaining canonical rows and ALL retained integrations including Fire Wall,Cinder Mine,alternative prerequisite routes,environmental effects and combos. Full content → five-step desktop/mobile creator verification → multiple UI concepts for approval before redesign. Preserve14TP/max7,D1/C2/B3/A5,no startingS,numeric signs,scrolling,no Leadership,adult Genin18+,approved art/LFS. Six disputed weapons remain unconfirmed.
