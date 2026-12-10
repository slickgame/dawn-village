# Sword foundations — v138

Live planning workbook Ninja Tools Simple Pool A31:T32,read2026-10-09;exact snapshot sword-source-v138.json. Maps PLN-TOOL-050/051 only. Sword Quickdraw D1/Power10/Accuracy86/CD1;Ready blade adds10 Accuracy and30% Bleed check. Crosscut C2/requires Quickdraw/Power10×2/Accuracy82 each/CD1;both hits must land for one45% Bleed check. Both zero Chakra/signs/ammunition,equipped Priority Sword. Two purchases/3TP. Tools31 mapped rows;NOT full creator completion.

## Blade state

Sword Quickdraw unlocks Ready Sword combat utility for the Jōnin;not a paid creator choice. Ready Sword spends the main action,no resource cost,and sets bladeState Ready. Undefined state defaults Ready at first encounter use;Sword attack attempts set Drawn,including misses and Clone/Substitution diversion. Ready bonus snapshots before drawing. State persists in combat save/reload;cooldowns remain ordinary own-turn cooldowns. Unequipped/Disarmed Sword cannot Ready or attack. Existing characters do not receive new learned moves. Ready is not restored for free by Wait or Guard.

Working state choices:Ready Sword command,main-action cost,undefined→Ready policy and shared one-blade state are implementation bridges;source specifies Ready/Drawn behavior but no resheathing command,per-instance handling or starting stance. Per-weapon instances,swap/unequip/re-equip semantics and Genin/later-training utility wiring remain OPEN. No new UI redesign.

## Bleed and formulas

Each Crosscut attempt independently resolves accuracy/defense/damage. Only two actual landed hits permit the single45% check;Clone/Substitution/missing second hit do not count. Quickdraw requires Ready at attempt start and one landed hit for30%. Current shared Bleed bridge requires positive HP wound damage,so wholly absorbed sequences do not bleed. Tick damage=max1,floor20% of summed noncritical HP damage;3 target turns. Crosscut uses both hits combined. Critical damage is excluded from the wound basis. Existing stronger Bleed is retained;same-family status never creates two stacks. Guard mitigates wound basis normally.

Source explicitly leaves Bleed magnitude/duration to shared calibration. The3-turn/20% wound bridge and positive-damage gate are WORKING values,not locked canonical rules;global Bleed calibration remains OPEN. Existing Sword damage uses Strength and internal Blade familiarity (Sword proficiency alias),not generic tool score when Blade is present;existing canonical weapon accuracy bridge uses Agility/Perception. Formula coefficients remain working as documented in v136.

## Verification

15 focused tests pass;844 selected/841 pass/3 unchanged baseline failures:accuracy-team checkpoint shape,Low Feint,Kunai Feint. Four older v89/v10 failures remain separately tracked. Tests cover legal chain/utility cost,Blade scaling,preview bonus/purity,miss/draw,Ready main action,independent hits/single Bleed,absorption/Substitution/Clone,status preservation,equipment/Disarmed,save/cooldown and no auto grants. No JSX edits/local full build or fresh live campaign;prior automatic rejection of Create new assignment due to save overwrite remains binding. Exact-commit Vercel status checked separately after publication. Adult Genin18+/intro-age and unrelated Actions startup failures remain tracked.

## Next and retained scope

Read full Sword source chain for Deflecting Guard,Quickdraw Counter,Guard Break Cleave and remaining capstone rows. Continue confirmed Chain&Sickle/WarFan/ChakraBlades and Arsenal Scroll,eligible B/A Summoning,remaining canonical rows and ALL previous extensions. Keep Fire Wall/Cinder Mine,alternate prerequisites,environment/combos,Thread/Sensory/storage/gear/ammo,post-KO fields/smoke,Ricochet/payloads,SealBreak/Reserve/walls,Dampening/upkeep/prep strain,Senbon training,mixed damage/global defenses,reaction precedence,blast-zone authoring and Staff equipment/training limits OPEN. Content completion precedes five-step desktop/mobile verification and multiple UI concepts for approval before redesign.
