# Elite Sensory — v116

Source: live planning workbook, Sensory Simple Pool A20:T23, preserved in elite-sensory-source-v116.json. Implements PLN-SEN-040 Battlefield Sense, PLN-SEN-041 Coordinated Opening and PLN-SEN-042 Wide Signature Sweep. All21 Sensory creator rows now have runtime implementations: two foundations/nineteen paid choices. This does NOT complete all Sensory integrations or all creator content. Core expansion remains30/30 separately.

## Locked source behavior

All three are A-rank/5TP and require Sensory Arts65+. Battlefield Sense requires Combat Relay, costs18 Chakra/8 signs/CD4. For2 caster own turns, conscious allies gain10 Accuracy and10 Evasion, strongest in their respective families. Activation and new Hidden/suppression events check in-range concealed enemies at+20 detection; successful information is squad-shared Detection, not automatic Reveal or secret identification.

Coordinated Opening requires Tactical Advance, costs20 Chakra/6 signs, once per encounter. Conscious allies gain20% Turn Gauge and their next damaging attack gets15 Accuracy/15 percentage points Critical Chance. These use the strongest bonuses with Relay/Callout/Analyze/Opening, with no direct damage rider. Each ally consumes independently on hit or miss; unused openings expire after2 recipient own turns.

Wide Signature Sweep requires Signature Pursuit, costs18 Chakra/10 signs/CD4. Fresh unsuppressed signatures in range are automatically Detected. Hidden/suppressed or previously Detected targets individually contest at+30 for2-target-turn Revealed. Previously Revealed targets refresh to2 turns without RNG; failed contests preserve existing Detection. No HP, technique, clone identity, trap or unrelated secret disclosure.

Each full prerequisite path fits legal creation: Battlefield Sense9TP/three purchases; Coordinated Opening12TP/four purchases; Sweep8TP/three purchases. They cannot all be purchased together under14TP. Runtime and creator enforce Sensory65+. Existing characters receive no automatic grants.

## Explicit working integration policies

Battlefield's shared aura uses the caster's condition-turn clock and is suspended when that caster is unconscious. Conscious independent allies/summons receive bonuses; puppet proxies do not. Existing nearby Sensory range/observation bridge remains. Detection shares one strongest observer/event check with passive Sense, rather than rolling per ally. Saved event keys include activation revisions; identical reloads, previews and losing an aura source cannot reroll. Reapplication/new activation is a new detection event. Detection duration reuses the existing passive one-target-turn bridge. Full mission distance/terrain and confidence tiers remain OPEN.

Granting action does not immediately count against a recipient's opening or caster's aura duration. Existing timeline own-turn accounting is retained. Coordinated20-point scheduling reuses v115 bounded pending gauge credit for the acting recipient, preserving a positive subsequent recovery; others clamp at current action time. It does not alter Agility. Once-per-encounter is spent on a paid attempt including a cast that later fails/is interrupted; reserved execution may complete that same cast after reload. A fresh encounter resets combat-local use state. No encounter reset is performed on existing saves.

Coordinated bonuses are captured once per damaging action and shared by its hits/targets; item damage gets Accuracy but retains its no-critical rule. Support/DoT/environmental packets do not consume the opening. Battlefield temporary Evasion is strongest with Tactical Advance/Predicted Counter; existing direct-reaction exclusions and permanent training remain. Existing defense order/rounding and older attribute formulas are unchanged and still need canonical reconciliation.

Sweep interpretation: fresh visible unsuppressed enemies get Detection only; previously Detected visible enemies still contest to gain Reveal. Already Revealed refreshes exactly2 turns. This interpretation is explicit because source wording distinguishes automatic Detection from contested Reveal.

Status badges show active Battlefield/Coordinated support. Fight commands/details show Once per encounter rather than an invented numerical cooldown. Numeric signs remain. This is functional feedback, not the requested future UI redesign.

## Verification

457 focused/regression tests:454 pass/3 unchanged documented baseline failures (accuracy-team snapshot and two physical/illusion feint preservation cases). All20 new tests pass: legal builds/gates/no grants; recurring and strongest detection; saved no-reroll tokens; aura expiry/KO/range; gauge scheduling; bonus stacking; hit/miss/item/multi-hit handling; encounter use; interrupted/delayed casts/reload; Sweep automatic/contested/refresh rules; pure previews. CombatSandbox and JoninCreator JSX compile.

Four older v89/v10 failures remain separately tracked. Unrelated GitHub Actions startup failures remain. No full local production build, fresh live campaign or final visual desktop/mobile review claimed. Earlier automatic review rejected Create new assignment due to save-overwrite risk; NEVER bypass. Check exact-commit Vercel after push.

## Next and retained completion gates

Next: reconcile Sealing's storage/carry-capacity behavior and implement its D/C prerequisite chains in meaningful batches, then remaining confirmed Ninja Tools, eligible B/A Summoning and canonical source moves. All23 Sealing source rows remain tracked; existing similarly named actions do not prove source compliance.

Sensory21/21 creator rows does not close mission information, full observation/range/confidence or derived Shadow Clone Relay (PLN-SEN-050, not a creator purchase). These remain explicit integrations. Also retain Fire Wall/Cinder Mine, alternative prerequisites, environmental/collateral effects, combos, Thread objects/maintained links, packed-ammo unification, puppet artwork and canonical combat formulas/defense ordering.

Finish ALL creator content and retained integrations, then verify the five-step creator on desktop/mobile without overwriting a campaign. Only afterward present multiple UI concepts for approval before redesign implementation.

Preserve14TP/seven paid purchases/D1 C2 B3 A5/no startingS, numeric signs/scrolling, removed Leadership, approved Naruto-anime art/LFS, adult Genin18+ and tracked intro-age bug. Nunchaku/Tonfa/Dagger/Claws/Bow/Crossbow remain unconfirmed. PR38 DRAFT/UNMERGED; no merge/force push.
