# M4.1A Acceptance — Procedural Missions, Route Variety + Reward Economy

Hands-on validation is deferred until the planned cumulative M3.3C–E + M4 playtest.

## Build / launch

- [ ] `npm run build` succeeds.
- [ ] `npm run dev` launches the newest branch.
- [ ] Mission Board launcher reads **M4.1A**.
- [ ] Existing Equipment, Bingo Book, Mastery Training, Development Records, and standalone Combat Test still open.

## Mission generation

- [ ] Mission Board shows four stable missions for the current village day.
- [ ] Reopening the Mission Board does not reroll the same day's missions.
- [ ] Mission archetypes include both original and expanded types over multiple board cycles.
- [ ] Mission title/objective/archetype remain coherent after procedural decoration.
- [ ] Posted rank, base pay, terrain, civilian risk, and briefing confidence remain visible.
- [ ] Hidden escalation truth is not exposed on the Mission Board.

## Archetype identity

Across repeated missions, confirm that the same archetype keeps recognizable anchors while intervening content changes.

- [ ] Escort begins by securing the client and still has an escort objective.
- [ ] Investigation/recon missions emphasize information gathering.
- [ ] Rescue keeps a civilian-recovery focus.
- [ ] Suppression/capture can generate more threatening route content.
- [ ] Protection and Search & Recovery use their specialized objective nodes.

## Procedural route

- [ ] Route length varies between missions.
- [ ] Random nodes come from more than one content family.
- [ ] Accepted mission route does not reroll after closing/reopening UI.
- [ ] No obvious duplicate scenario appears twice in the same route.
- [ ] Completed M4.1A scenario IDs are stored in mission history for repetition weighting.

## Branch route

On a mission with a route decision:

- [ ] Branch node presents **safer route** and **faster uncertain route**.
- [ ] Safer route adds route time/readiness as described.
- [ ] Riskier route does not add the safer-route time cost.
- [ ] Only the selected branch node becomes playable.
- [ ] The unselected branch is visibly marked skipped.
- [ ] After resolving the chosen branch, route progression rejoins at the merge node.
- [ ] Saving/reloading after selecting a branch does not change the branch.

## Field event pools

Confirm several of these appear across missions:

- [ ] social interaction,
- [ ] environmental obstacle,
- [ ] investigation clue,
- [ ] opportunity/rest-style node,
- [ ] ordinary encounter.

For field events:

- [ ] baseline choice always works when intended.
- [ ] utility choices only enable when a documented capability exists.
- [ ] utility source names the ninja/technique or specialty providing it.
- [ ] field Chakra cost appears and is deducted where appropriate.
- [ ] another eligible squad member can provide a capability if the first provider cannot pay the Chakra cost.
- [ ] KO'd ninja cannot provide field utility.

## Ordinary encounter

On a rank-appropriate random encounter:

- [ ] Encounter is presented as expected mission danger, not a hidden escalation.
- [ ] Engage in formation starts combat.
- [ ] Sensory/scouting preparation can start the encounter prepared when available.
- [ ] Infiltration/deception bypass choice appears only when supported.
- [ ] Successful bypass avoids combat and advances the route.
- [ ] Failed bypass starts combat and cannot be rerolled by reopening the mission.
- [ ] D-rank ordinary opposition is noticeably below professional dangerous-escalation opposition.
- [ ] C-rank ordinary opposition is stronger than D-rank without becoming an elite hidden-escalation fight.

## Ordinary combat integration

- [ ] Existing Fight / Items / Tactics targeting still works.
- [ ] Hand-sign timeline and casting still work.
- [ ] Proficiency still affects jutsu execution.
- [ ] Combat telemetry records technique use.
- [ ] Mission HP/Chakra/items/projectiles enter combat at their current mission values.
- [ ] Ending resources write back into the mission after victory or defeat.
- [ ] Victory aftermath offers **Continue Mission**.
- [ ] Defeat leads to mission failure/debrief.
- [ ] Ordinary encounter does not receive dangerous Jonin-lead bonus scaling.

## Dangerous escalation regression

- [ ] Hidden dangerous encounters still trigger separately from ordinary encounters.
- [ ] Advance Sensory/tracking warnings still affect dangerous encounter options.
- [ ] Jonin Takes Point still uses the enhanced Jonin-lead profile.
- [ ] Defensive Formation remains gated by advance warning.
- [ ] Emergency Withdrawal still works.
- [ ] Dangerous enemies remain clearly stronger/more professional than ordinary D/C encounter enemies.
- [ ] No permanent injury/death is applied yet.

## Resource persistence

During one mission with field utility + ordinary combat + dangerous combat if available:

- [ ] field jutsu Chakra persists into combat,
- [ ] combat Chakra persists back to field,
- [ ] HP persists between encounters,
- [ ] projectile stock persists,
- [ ] item inventory persists,
- [ ] mission encounter counter increments,
- [ ] standalone Combat Test does not overwrite mission resources.

## Reward economy

Before mission:

- [ ] Mission Board shows base contract pay.
- [ ] D-rank mission normally shows one optional bonus objective.
- [ ] C-rank mission normally shows two optional bonus objectives.
- [ ] Optional objective bonus values are visible before accepting.

At debrief:

- [ ] Base contract pays only on mission success.
- [ ] Earned optional objectives show their bonus.
- [ ] Missed optional objectives show **Not earned**.
- [ ] Ordinary combat victory adds modest expected-threat hazard pay.
- [ ] Avoided ordinary combat does not add combat hazard pay.
- [ ] Dangerous victory compensation scales above ordinary hazard pay.
- [ ] Responsible withdrawal from a hidden escalation can award intelligence/withdrawal compensation.
- [ ] Failed routine mission does not receive the normal base contract.
- [ ] Total payout equals the visible ledger components.
- [ ] Filing the report changes ryō by exactly the displayed total once.
- [ ] Reopening/acknowledging the report does not pay again.

## Mission progression / development

- [ ] Mission time advances the village day on report filing.
- [ ] Reputation changes once.
- [ ] Teamwork success gain still applies.
- [ ] Genin fatigue increases appropriately.
- [ ] Mission records update for Jonin and Genin.
- [ ] Field utility contributions appear in Development Records.
- [ ] Repeated field applications still move Suspected → Confirmed without exposing hidden raw aptitude values.
- [ ] Ordinary combat technique use still contributes to proficiency/combat records.

## Scenario repetition

After completing several M4.1A missions:

- [ ] Scenario variety is noticeable.
- [ ] Exact same event does not dominate consecutive missions.
- [ ] Archetypes still feel related despite randomization.
- [ ] Randomization feels like meaningful mission variation rather than arbitrary disconnected rooms.

## Cumulative gate

Do not begin the continuous action-gauge rewrite until the cumulative test confirms:

- M3.3C casting/timeline,
- M3.3D mastery training,
- M3.3E development records,
- M4.0A–D mission loop,
- M4.1A procedural routes / ordinary encounters / reward ledger.
