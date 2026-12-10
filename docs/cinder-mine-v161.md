# Cinder Mine — v161

Parent3b572811df893ab0097f60b9a7a5f756c6e9140a. PR38 DRAFT/UNMERGED;no merge/force-push. Live Moves!A188:AU188 captured in cinder-mine-source-v161.json;Implementation Rules!A1:J25 read for TRAP/SENSOR/ZONE/UTILITY rules. Workbook unchanged;Cinder source status is WORKING.

## Implemented

NIN-113 Cinder Mine:B3,14Chakra,5numeric signs,CD2. Fire affinity,Ninjutsu50,Fire Wall OR Flame Arc prerequisite. Current creator trap-training proxy is Ninja Tools specialty. Each Ember Shot→C2→Cinder chain costs6TP/three purchases. No move automatically granted to existing characters.

Select enemy Front/Mid/Back. Placement causes no immediate damage. First entering hostile unit triggers the one-shot payload; leaving/standing in the band does not. Voluntary,forced and path-based movement feed the shared entry hook;receipts prevent outer-wrapper replay. Consumed state is committed to the owner before recipient cleanup;save/reload cannot refresh it. One active mine per caster;new placement replaces the prior mine with a new identity. Caster KO does not itself remove it while its owner record remains in battle.

Detonate Cinder Mine appears only when the owner has a live mine and a legal currently targetable occupant. It consumes the owner's main action,not a free reaction,and costs no additional Chakra. Exact target must occupy the mine band;no hidden-target/front-screen bypass information leak or fallback attack. One occupant is hit,not an invented whole-band explosion. A fully absorbed blast still spends the mine.

Inspect Traps is an ordinary zero-Chakra/main-action utility for human combatants,available regardless of hidden mine presence so menu availability leaks no mine existence. Select an allied band and contest its hidden Cinder Mines. Failed scans confirm no new information,not safety. Knowledge is per-observer and saved;owner sees own mine. Disarm Cinder Mine appears only for detected hostile mines in the observer's current band. Select the mine;spend a main action on the contest. Failure leaves it armed without invented backlash;success consumes it. These are encounter utilities,not paid techniques or automatic Cinder grants.

Combat UI includes mine/inspection band selectors,known-marker readout and detected-mine disarm selector. Enemy placement log hides the band. Default AI candidate movement avoids mines that actor has actually detected;hidden mines do not influence this filter. Manual AI detonation uses legal occupants only. Automatic suspicion/probing/disarm planning,custom AI adapters and broader sensor techniques remain OPEN.

## Working values and retained limits

The source supplies B/14/CD2/base24 and band/one-shot/visibility rules but not exact raw gates,signs,contest math,lifetime or manual timing. Working choices:

- Ninjutsu50,5signs,Ninja Tools specialty as creator trap-training proxy. Alternative earned trap-training access and exact strong-Control gate calibration remain OPEN;this is not a newly locked specialty restriction.
- Payload24×(1+.004E(Control)+.003E(Ninjutsu)),snapshot with chakra-output modifier. Wet×.75;Dampening/barriers apply;positiveHP permits45% Burn2,unless Wet/Burn immunity/puppet immunity. No new buildup meter. No critical roll. Guard/Protect/Substitution/evasion do not intercept this stationary zone classification;global defense/profile reconciliation remains OPEN.
- Concealment=.6E(Control)+.4E(Perception). Detection=.6E(Perception)+.4E(Sensory);disarm=.5E(Control)+.5E(Tools). Contest chance clamp10..90 of50+.5(score−concealment). One roll per attempted action/mine;failed inspection can be retried by paying another main action.
- Mine lasts until spent/replaced/encounter end;owner record removal currently removes its mine. Mission-to-battle terrain persistence and absent-owner storage remain OPEN. One-shot receipts survive full battle JSON;special summon/puppet mission persistence is not claimed for a human-only creator technique.
- Cinder entry resolves before Fire Wall and existing tool-entry fields;no recursive free attacks/Pack Momentum from zone damage. Multi-owner mines can each fire once at an entrant. Broader environmental priority,water/rain extinguishing,ignition/cover/collateral and custom same-event out-and-back movement remain OPEN.

## Verification and next

15 focused tests cover legal alternate creator chains/training gates,placement payment,no auto grants,one-shot/receipt/KO movement,hidden knowledge,inspection/disarm,AI known-path rule,manual legality/main-action timing,Wet/Barrier,save/replacement and delayed selection. Final selected suite:1217tests,1214pass,3 unchanged failures. Known3 selected-suite failures and4 separate older v89/v10 failures remain;Actions startup failures and adult intro-age bug remain tracked. Local full build unavailable;check exact-commit Vercel after publishing. No fresh live campaign;prior save-overwrite rejection remains binding.

NEXT: Firestorm Vortex CJ-001 (Fire Wall+Vacuum Pull) as a real paired fusion:prime/reservation and partner timing,Chemistry35/Drill20,TTS/accuracy,base28 output,Pull/BurnII/hazard,60% failure components,no doubled component damage,queue preview and interruption rules. Then retained elemental environment/prerequisite/canonical integrations and ALL earlier scope: Sensory/scent,Sealing/Medical/Puppetry,gear/economy/Genin,global formulas/Resolve,summon terrain/AI/reactions/persistence.

20/20 eligible named summon kits is NOT all creator content. Full content/integrations precede safe five-step desktop/mobile creator verification,then multiple UI concepts for approval BEFORE redesign. Keep14TP/max7,D1/C2/B3/A5,no startingS,numeric signs,scrollable techniques,no Leadership,adult Genin18+,approved art/full remote LFS. Six disputed weapons remain UNCONFIRMED.
