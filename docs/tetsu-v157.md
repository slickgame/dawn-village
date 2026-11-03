# Tetsu — v157

Parent 2ade2cbd5b887e6786ad9b524f3b2bc0fcfe2ddb. PR38 DRAFT/UNMERGED; no merge or force-push. Live source: Summoning Rebuild!A370:F386, captured in tetsu-source-v157.json on 2026-11-03. Source workbook unchanged.

## Implemented kit

SUM-020 Tetsu: separate Monkey A5 purchase; call24 Chakra/7 numeric signs,148HP40Chakra,Large×.55. Four commands use own resources/cooldowns. Monkey4/4 and18/20 eligible named kits playable, NOT full creator content/integration completion. Hakuzen remains later-only. No automatic grants to existing characters.

- Masterstaff Crush: free Reach Power18/Accuracy85, no rider. Mid avoids Contact advance; Back requires ordinary movement.
- Commander's Call:6 Chakra/CD2,up to2 conscious allies across allied bands,excluding Tetsu. Each receives one Commanded Strike until end of next recipient turn. Next Contact/Reach attempt gains10 Accuracy and10% final damage on landing; consumed on hit,miss,Clone diversion or Substitution. Reapplication refreshes,not stacks. Selected IDs retained through casting; no replacement targets.
- Grand Staff Arc:6 Chakra/CD2,up to3 selected enemies in frontmost occupied band. Independent Reach Power11/Accuracy83 hits,one payment,no Push/Bind/debuff.
- Brace Command:5 Chakra/CD2,one conscious ally across bands. Standard Guard state,no ally action spent and no3-Chakra refund. Ordinary direct-hit mitigation/consumption applies; misses preserve it. Expires when recipient commits next normal action,including sign commitment; ordinary Guard can replace it. No stacked Guard multiplier.
- Nimble Climber identity retained; authored size-appropriate minor-terrain adapters remain OPEN. No normal Formation Shift discount or impassable/barrier bypass.

## Working policies and retained limits

Source leaves raw attributes open: existing factory stats retained. Commands use0 signs;CrushCD0. Conscious excludes KO/incapacitation/Sleep/Freeze/Stun. Puppet chassis are not conscious recipients. Brace allows self because source excludes self only for Commander's Call.

Commanded accuracy follows existing strongest-only accuracy buffs. Final damage bonus applies after defenses; multi-packet/area attempts consume one marker and apply to eligible packets in that attempt. Separate Linked Opening and Commanded damage multipliers currently multiply,while their accuracy bonuses do not add. This is a working cross-effect policy pending global formula/reaction reconciliation. Preview uses existing multi-hit aggregate rounding limits. Command expiry uses normal recipient end-turn ticking,including skipped turns under existing conditions. Automatic eligible Contact/Reach counterattacks can spend the next-attempt marker. Source dismissal does not erase already granted timed commands.

Brace uses ordinary Guard classification (Guard Break applies),not a barrier or special reaction. Existing engine packet eligibility/rounding and custom utility event timing remain shared integration concerns. Ordinary no-main-action shifts/dismissals do not consume it. Standard main-action completion fallback clears unchanged grants without clearing a newly reapplied self-Brace. Full environment/custom damage and reaction arbitration remain OPEN.

Retain ALL previous work: Fire Wall,Cinder Mine,alternative prerequisite routes,environment/combo adapters,canonical aliases/global formula/Resolve,mission Sensory,Sealing media,Medical/Puppetry,gear/economy/Genin loadouts,Nimble terrain,Numako Oil after exit,Kanna critical deterioration/0HP targeting/nominal-turn/Ward environmental and Dispel adapters. Six disputed weapons remain UNCONFIRMED. Nothing dropped to rush UI.

## Verification and next

16 focused tests pass.1161 selected tests:1158 pass,3 unchanged failures (enemy support invalid snapshot shape,Low Feint longer penalties,Kunai Feint longer debuffs). Four older v89/v10 failures and unrelated Actions startup failures remain separately documented. Functional target labels updated in CombatSandbox;local full build unavailable,check exact-commit Vercel after publishing. No fresh live campaign;prior automatic save-overwrite rejection remains binding.

NEXT: live-source Kageo SUM-024 B-rank Dog,then Gento SUM-025 A-rank Dog. Then remaining canonical rows and ALL retained integrations. Complete content,verify full five-step desktop/mobile creator without overwriting saves,then present multiple UI concepts for approval BEFORE redesign.

Preserve14TP/max7,D1/C2/B3/A5,no startingS,numeric signs,scrollable starting techniques,no Leadership,adult Genin18+ (old intro bug tracked),approved art and remote Git LFS assets.
