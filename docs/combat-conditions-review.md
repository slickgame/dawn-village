# Combat conditions and medical foundations — version 47

This implements the first stage of the [accepted combat revision](combat-revision-d-rank-v1.md). PR #38 stays draft and unmerged. Values are working balance, not final loot/combat calibration.

## Implemented

- Sweeping Kick, Driving Strike and Guard Break cost zero chakra, with cooldowns of 2, 1 and 2 subsequent own turns. Straight Punch remains available. Ordinary Shuriken Fan, Crosscut and Staff Sweep also cost zero chakra with CD 2; equipment/ammunition requirements remain.
- A cooldown starts when an action is committed, including misses. Other actors' turns and opening menus do not reduce it. Skipped own turns do. Checkpoints retain counters; a reserved cast can finish while its cooldown is active.
- Guard Break bypasses ordinary Guard, while retaining jutsu-derived defense reduction. Driving Strike consumes Off-Balance for +20% damage; other physical follow-ups consume it for +15%. Defense Down adds +15% direct incoming damage; vulnerabilities use the strongest applicable bonus rather than multiplying.
- Off-Balance can interrupt a current hand-sign cast when applied, even without damage. Footing pressure and the existing damage-interruption chance share one contest. Control, Resolve and proficiency influence resistance; interrupted casts retain the existing partial chakra/time refund.
- Slow reduces actual turn-meter fill speed by 20% for two target turns, preserving earned progress. New encounters use repeated speed-based action scheduling and the visible forecast follows the same schedule. Saved pre-meter encounters preserve their queued current actor when upgraded.
- Damage Output Decrease reduces direct outgoing damage by 15% for two target turns. Accuracy Down subtracts 15 percentage points for two target turns.
- Burn lasts four target turns, dealing min(6, max(1, ceil(2% max HP))) at each affected actor's turn end. It also ticks on a lost action. Reapplication refreshes duration without stacking intensity.
- Paralysis lasts four target action opportunities, with a working 25% skip check. It cannot force consecutive skips or refresh while active. Expiry/cure protects one subsequent own opportunity against reapplication. Checking/reloading the same turn does not reroll it.
- Ember Shot can inflict Burn. Static Touch and Spark Needle can inflict Paralysis; contact has a higher base application chance. Senbon Pin applies Slow. False Sound applies Accuracy Down, Distracting Image applies Defense Down, and mutant-form intimidation applies Damage Output Decrease.
- Innate affinity no longer acts as passive elemental armor. The user's affinity cost/power synergy remains. Explicit barrier metadata is supported as an elemental interaction point; the broader barrier/cover redesign is still pending.
- Recovery now separates Guard (up to 3 chakra), Wait (8), universal Charge Chakra (14) and trained Chakra Focus (16, CD 1). Charge Chakra is still an immediate whole-turn action; the proposed exposed interruptible channel is not implemented in this stage.

## Specific D-rank medical cures

All cost 5 base chakra with CD 1, use existing hand-sign/proficiency rules, and target a conscious ally with the matching bodily condition. They grant no HP and cannot remove illusion-origin conditions. No automatic unlock, revival, universal cure, Diagnostic or Field Stabilization was added.

| Technique | Removes |
| --- | --- |
| Steadying Touch | Off-Balance; cannot undo an already interrupted cast |
| Guard Recovery | Defense Down |
| Mobility Recovery | Slow |
| Strength Recovery | Damage Output Decrease |
| Clear Sight | Accuracy Down |
| Nerve Release | Paralysis |
| Burn Treatment | Burn |

The seven techniques enter existing supervised village instruction and the shared field-instruction pool. Field teaching requires a knowledgeable qualified teacher and medical foundations for both participants. Existing knowledge/progress is preserved; 100 learning unlocks a move through the established learning flow, not on loading a save. Some bodily status sources are still future content: Genjutsu-origin Accuracy/Defense Down deliberately cannot be cured by these medical techniques. Healing Palm retains its separate small-healing role.

## Persistence and scope

No loot tables, matching-key rules, pack capacity or mission reward accounting changed. Existing condition/cooldown fields are serialized in the normal combat checkpoint. Old action definitions are upgraded without resetting HP, chakra, ammunition or pending casts. An already reserved old cast finishes under its recorded action; subsequent use follows the new definition. Legacy scripted Nao irritation/dressing and old weakening already in progress retain compatibility.

This is not completion of the full combat design. Next: Academy Clone/conditional Substitution/Transformation; then broaden ordinary Taijutsu, Ninjutsu and Genjutsu and connect learning paths; simple medical buffs/Numbing Touch; authored herb-based Nao reward and gradual mutant imitation; reach, multi-target and full elemental-barrier rules; weapon damage calibration. Ground/size resistance for throws/footing and Genjutsu release remain to be authored. Do not claim new named planning candidates are playable before their mechanics and learning paths exist.

## Validation and visual review

Validation is being recorded against the pushed source commit. The focused tests cover target-turn expiry, anti-lock protection, cooldowns, true meter scheduling, one-roll Off-Balance interruption, specific cure validation/reserved execution, legacy checkpoint upgrade and elemental-affinity neutrality, alongside mission inventory/persistence regressions.

The browser review uses the actual game and normal combat checkpoint with prepared known techniques and conditions, not generated mockups. Widths: 1440, 768 and 390. It checks cooldown availability, valid/invalid cure targeting, medical details, unchanged counters while browsing and reload. The existing full-game original-art workflow also runs. Prepared review fixtures do not grant these techniques to player saves.

Reference: [approved participant picker](https://drive.google.com/file/d/1tYkSh70zBLpMrwBWeoQ8ZYnByN4qHFX6/view), consulted from Drive. Compare the shared navy panels, restrained gold borders, cream text, actual characters, explicit target/cost facts and reachable actions. This field-practice reference establishes visual language; it is not a newly approved combat-layout concept.
