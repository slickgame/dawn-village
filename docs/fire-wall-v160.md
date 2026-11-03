# Fire Wall boundary batch — v160

Parent3a8fe58e803bba6129e8de99e0f8b861f2d255f9. PR38 DRAFT/UNMERGED; no merge/force-push. Live Moves!A186:AU189 and Combination Jutsu!A1:V4 captured in fire-wall-source-v160.json; Learning Routes!A1:F20 read. Source workbook unchanged. Source rows are WORKING, not locked balance numbers.

## Implemented

Fire Wall NIN-112: C2,12Chakra,3 numeric signs,CD2. Fire affinity,Ninjutsu35,Ember Shot prerequisite. Select enemy Front↔Mid or Mid↔Back. No initial attack/damage. Automatic Fire exposure on each actual adjacent crossing in either direction, including supported voluntary shifts, auto-advances, retreats, Push/Pull and snapshot-based movement. Does not block movement or projectiles. Path helpers and outer movement wrapper share a receipt so exposure is not duplicated.

Furnace Wave now accepts Flame Arc OR Fire Wall. Both Ember Shot→C2→Furnace Wave→Flamebreak Wave paths cost11TP/four purchases. Existing characters receive no new move automatically.

Working choices where source is unspecified:3signs;Ninjutsu35;two subsequent caster turns;one active wall per caster (recast replaces); exposure base8×(1+.004E(Control)+.003E(Ninjutsu)), snapshot at placement with chakra-output adjustment. Wet multiplies exposure by.75 and blocks new Burn. Dampening and barrier absorption apply. Positive HP exposure permits30% Burn for2 recipient turns; longer existing Burn is not shortened. Burn immunity and puppet immunity respected. Guard, Protect, evasion and Substitution do not intercept stationary zone exposure under this working hazard classification. Zone damage has no critical roll and does not trigger Pack Momentum.

Boundary choice commits before signs and survives delayed casting/save reload. Full battle JSON preserves wall ID,power,owner,expiry and movement receipt. State is encounter-local; existing field lifecycle ends walls when the caster is absent/KO. This lifetime policy is WORKING, not a source-locked rule. Persistent terrain after caster exit, custom same-event out-and-back movement, mission-to-battle transfer and generic environment damage adapters remain OPEN. Shared hazards stop movement at KO.

Functional UI: boundary selector; current active walls, snapshot intensity and subsequent-owner-turn duration. This is not a redesign. Firestorm Vortex is explicitly marked not integrated, not advertised as available.

## Retained next work

- Cinder Mine NIN-113: B3,14Chakra/CD2/base24 from WORKING source; Fire Wall OR Flame Arc prerequisite. Concealed band trap,first entrant/one-shot trigger,manual detonation legal window,detection/disarm and saved ownership/charge must ship together. Not implemented or granted in v160.
- Firestorm Vortex CJ-001 remains OPEN: paired prime/reservation,partner timing before primer next main turn,Chemistry35/Drill20,TTS and accuracy,base28 fusion,Pull/BurnII/hazard,60% failure components,avoid double component damage,queue preview and AI. Fire Wall alone does not close this combo.
- Rain/water/wind intensity/duration modifiers,environmental ignition/cover/collateral,heated Furnace aftermath and other basic-Fire prerequisite alternatives remain OPEN. Do not invent locked weather values.
- All prior canonical rows and source integrations remain in the complete checklist: Sensory/scent,Sealing/Medical/Puppetry,gear/economy/Genin,global formulas/Resolve,summon terrain/AI/reactions and persistence.20/20 eligible named summon kits is NOT all creator content.

## Verification

11 focused Fire Wall tests plus7 existing area-Fire tests. Final selected regression:1202tests,1199pass,3 unchanged known failures. Three previously documented selected-suite failures (enemy support snapshot,Low Feint longer penalty,Kunai Feint longer debuff) and four separate older v89/v10 failures remain tracked. Exact-commit Vercel status checked after publish; local full build unavailable. No fresh live campaign; prior save-overwrite rejection not bypassed.

Keep14TP/max7,D1/C2/B3/A5,no startingS,numeric signs,scrollable techniques,no Leadership,adult Genin18+(old intro-age bug tracked),approved art/full remote LFS. Nunchaku,Tonfa,Dagger,Claws,Bow,Crossbow UNCONFIRMED. After ALL content/integrations: safe five-step desktop/mobile creator verification,then multiple UI concepts for approval BEFORE redesign.
