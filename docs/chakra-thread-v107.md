# Chakra Thread and Tether Rescue — v107

Core expansion **30/30 playable**. This does not finish all creator content. PR38 remains draft and unmerged; no UI redesign.

Source read October7,2026: workbook Moves!A156:AU156 (NIN-018), Discipline Expansion!A1:T5 (PLN-NIN-703), Scaling Rules!A1:H10. Source workbook numbers unchanged.

| Move | Rank / TP | Base Chakra | Numeric signs | CD | Effect |
|---|---|---:|---:|---:|---|
| Chakra Thread | D /1 |3|0|0|One authored light-object Retrieve/Hold/Place/Stabilize interaction; no living targets |
| Chakra Tether Rescue | B /3 |12|4|3|One other adjacent-band ally moves into caster band, including incapacitated allies |

Chain costs **4 TP /2 purchases**. Ninjutsu20/50 gates; real Thread prerequisite; existing14 TP/seven-purchase limits unchanged. Purchased techniques hydrate through saves. Existing characters gain neither move automatically.

## Thread utility

The canonical row specifies automatic, immediate object utility, not body puppetry. Zero signs follows its Immediate classification; the older Normal priority label is not treated as a numeric sign count. Uses one main action with normal chakra payment.

Chakra Precision uses the source profile: .5 E(Control)+.3 E(Chakra)+.2 E(Perception), including sensory penalties. **Working conversions**, not locked source numbers: supported weight=min(5,1+WSS/25) kg; range=min(8,2+WSS/20) metres; stability=round(WSS). Authored interaction difficulty must not exceed stability. Same friendly band only. These conservative numeric limits resolve qualitative source gaps; the deprecated global output multiplier is not repurposed as a locked formula.

Active missions may author `threadObjects`, copied into combat state. Each has a unique id, kind object/tool, side, band, weightKg, distanceMeters and explicit interactions with id/mode/optional difficulty. Living, heavy, out-of-range, enemy-side, other-owner, inactive and malformed objects are excluded. Only Retrieve/Hold/Place/Stabilize are accepted. The UI displays legal object actions; no valid action means the command is disabled.

Execution marks the selected authored interaction completed and records object/thread id, mode, weight limit, range, stability and interaction id. Retrieve puts the object at zero distance; the object is assigned to the acting owner. It creates no inventory items or ammunition. Hold/Place/Stabilize resolve one authored interaction; their completion does not invent an ongoing restraint, trap payload or equipment stat buff. Completed actions cannot be repeated. State survives combat JSON saves and inputs remain immutable.

**Still OPEN:** author object opportunities across real mission encounters, persistent mission/inventory recovery and placement rules, generic trap payload/equipment-stabilization consumers, maintained links/interruption/expiry, and Puppetry-controlled modules. This utility implementation is not a claim those broader integrations are finished, or that every existing encounter now contains usable objects.

## Rescue movement

Tether is distinct from basic Thread: it explicitly moves willing allies including incapacitated ones. Caster stays in place. No healing, stabilization, revival, turn-meter boost or extra ally action. One adjacent band only; Large/Giant, Bind/restrained/immobilized, Anchored, forced-movement immunity and blocked boundaries prevent use. Existing authored boundary hazards apply and HP cannot become negative. The target's voluntary movement allowance is neither consumed nor reset (working choice for externally forced movement).

Casting commits target ID, origin band and caster destination band. The exact bands and current movement restrictions are rechecked at resolution. A moved ally/caster or newly blocked/bound target causes dissipation, with no retargeting and no second payment. An incapacitated ally remains eligible through delayed casting/save reload. A condition-invalidated cast retains its paid cost/cooldown; missing targets use the existing timeline refund policy. No new reaction prompt.

## Verification

Command: `node --test scripts/test-*.mjs` over the 32 locally restored focused/regression test files listed in the release test manifest (not a claim of every repository test). **310 tests:307 pass,3 pre-existing failures**. Nine new v107 tests pass: creator/prerequisites/no grants; conscious/KO rescue; restrictions; boundary damage; delayed KO rescue/reload/single payment; invalidated casts; invalid objects; selected utility persistence/no supplies; all four modes and authored mission initialization. CombatSandbox and JoninCreator JSX compile using esbuild. No live campaign/browser test and no overwrite attempt.

The three failures reproduce on untouched v106: accuracy-team enemy-support checkpoint comparison loses an undefined toxinCoating property during JSON serialization; contact-cover Low Feint and disruption Kunai Feint expectations disagree with existing physical-versus-illusion debuff replacement. Baseline comparison output is included. The four earlier v89/v10 failures remain separately tracked and were not rerun here. Unrelated GitHub Actions startup failures, adult-Genin intro age bug and older formula discrepancies remain open. Deployment status must be checked for the committed SHA.

## Next

Full Puppetry, including Medical toxin contact-module delivery; remaining Sensory/Sealing/confirmed Tools; eligible B/A Summoning; remaining canonical moves and all tracked source extensions (Fire Wall, Cinder Mine, alternate prerequisites, terrain, combos and Thread integrations). Then verify the complete five-step creator and present multiple UI concept images for approval before redesign implementation. Preserve original art/LFS, numeric signs, scrollable starting techniques and no Leadership field. The six disputed weapon families remain unconfirmed.
