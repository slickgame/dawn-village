# Lightning creator content — v100

This batch implements four connected techniques, including both missing Lightning expansion entries and their prerequisites. Core expansion is18/30 playable. All four Lightning expansion entries now work; this does not mean the complete canonical Lightning catalogue or creator content is finished.

| Technique | Source | Rank / TP | Base chakra | Signs | CD | Power | Accuracy | Effect |
|---|---|---|---:|---:|---:|---:|---:|---|
| Nerve Shock | NIN-513 | C /2 |10|2|1|14|75|Contact;positive HP damage makes55 base Slow20% contest for2 target turns |
| Chain Arc | NIN-514 | B /3 |18|5|2|24 first target|78|Up to3 distinct ordered targets;each jump same/adjacent band;retained output decreases |
| Disrupting Current | PLN-LIT-702 | B /3 |17|5|3|18|90|Positive HP damage makes60 base Accuracy Down10-point contest for2 target turns |
| Storm Circuit | PLN-LIT-711 | A /5 |30|9|4|23 each|86|Up to3 targets in one enemy band;positive HP damage makes40 base Delay15 contest per target |

Normal affinity/proficiency rules may modify paid chakra and final hit/status probabilities. Source costs in this table are base costs. Normal defenses, Wet/Lightning interaction and current35-point external Delay cap apply. Neither expansion entry adds guaranteed Paralysis, automatic interruption, chakra drain or repeated bounces.

Creator chains: Spark Needle→Nerve Shock→Disrupting Current costs6 TP/three purchases. Spark Needle→Chain Arc→Storm Circuit costs9 TP/three purchases. Lightning affinity and discipline thresholds apply; Storm Circuit requires Primary Ninjutsu65. The implemented Spark Needle path is one of Chain Arc’s authored alternative prerequisites; Static Field remains an open catalogue/runtime task and is not falsely treated as complete. Saved characters do not automatically learn new techniques.

## Explicit working choices where older source rows leave exact numbers open

Nerve Shock retains source C rank,10 chakra,1 cooldown,Power14,Accuracy75 and contact range. Its two numeric signs and55-base Slow20% for two turns are working specifications for the source’s unspecified brief motor disruption. This is a separate status contest after positive HP damage, never guaranteed paralysis. It uses the existing elemental status/resistance model; global formula reconciliation remains separate.

Chain Arc retains source B rank,18 chakra,2 cooldown,Power24,Accuracy78 and up-to-three ordered same/adjacent-band targets. Five signs are the working cast conversion for Short Wind-Up. Each jump retains75% of the previous output; when both endpoints are Wet at resolution, that jump retains85%. Conductivity is snapshotted before Lightning consumes Wet, so later-jump math does not depend on mutation order. Unsupported metal/conductive-terrain modifiers remain open rather than receiving invented free bonuses.

A failed hit, Clone diversion, Substitution or invalid committed link stops propagation. An ordinary damage barrier absorbs its local impact but does not sever the electrical link. These are explicit working propagation choices; one payment/cooldown covers the whole sequence. No duplicate targets, arbitrary Front→Back skips or silent replacement targets. If an intermediate target becomes unavailable during casting, only the valid prefix executes. The live attack retains standard interception and defense behavior.

Chain Arc’s existing source references to cover/collateral/combo opportunities do not create new environmental destruction or combo systems in this batch. Those shared mechanics remain separate checklist work. The legacy Spark Needle currently differs from the canonical source (current9 chakra/Power10/Accuracy93/Paralysis chance versus source7/12/88 with unspecified Numb buildup). Its existing authored runtime was preserved; numerical reconciliation is explicitly open rather than silently remapped as exact source behavior.

## Verification and delivery scope

Ten new behavior tests plus177 regressions:187 passing. Tests cover legal creator chains, affinity/primary restrictions, ordered adjacency, duplicate/ally rejection, falling output, Wet retention and consumption, one resource payment, miss/Clone/Substitution/barrier behavior, invalid saved links, contact screening, exact Accuracy Down and stronger-condition preservation, capped Delay after positive damage, and actual delayed casting through JSON reload. CombatSandbox JSX compiles.

No fresh live campaign/browser verification is claimed. The previously blocked Create new assignment action was not retried. Existing unrelated GitHub Actions startup failures are not represented as passing CI. Branch feature/mission-routes-v33; PR38 remains draft/unmerged; original remote tree and LFS art preserved.

Next content work: remaining core prerequisite/effect chains (defensive Ninjutsu, Wind, Fire and advanced Genjutsu), full Puppetry including coating modules, then all remaining Sensory, Sealing, confirmed Tools and eligible higher Summoning rows. Keep the full checklist; no quiet scope cuts. After content verification, present multiple creator UI concept art examples for approval before implementing the redesign.
