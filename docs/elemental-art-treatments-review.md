# Elemental Development — A layout, three art treatments

Status: the user prefers the first review's Concept A layout. A final material/art treatment is awaiting approval. The live gameplay version remains v245.

## New review

https://dawn-village-playtest.vercel.app/design-reviews/elemental-art/index.html?concept=a

Every treatment preserves the same A composition: a large Wind exercise scene on the left, five nature choices below it, and the selected shinobi, three exercise choices and forecast on the right. Actions remain at the bottom.

| New concept | Materials | Reference relationship |
| --- | --- | --- |
| A — Gilded Chakra Scroll | Gilt plum cloth scroll, brass rollers, bound ink tabs, parchment forecast | Sensory Seal / Seal Archive |
| B — Sentry Ink | Charcoal painted slate, irregular double brass edge, plum cards, jade brush resource strokes | Sentry Slate |
| C — Parchment Practice | Dominant warm parchment, slim plum/gold binding, pinned participant slip, paper exercise cards | Field Folio / parchment archive panels |

The six newly supplied images are style references. The original A screenshot fixes the layout. No direction is treated as final solely because it appears first in the review.

## Planning and artwork

Read the current Game Planning hub, Visual Direction & UI Bible, Training/Jutsu Learning and branch handoff before this revision. Continue the mission-led growth trial and the pause on routine standalone training. Preserve the v244 Squad Instruction mentor/learner rail and its clear space between characters.

The materials are the same illustrated production assets used by the user's combat references: `seal-archive/archive-scroll.webp`, `hanging-slip.webp`, `folio-page.webp`, `tab-ink.webp`, `tab-paper.webp`, `brush-jade.webp`, portrait brush rings, `map-first` painted plates and the exact `mission-preparation/supply-slate-frame.webp`. The existing canonical Wind illustration and character art remain separate live layers. The asset audit found no missing material requiring regeneration. Reusing these original painted assets preserves their linework and texture.

## Accurate sample behavior

The standalone review uses the prior synthetic progressed squad and captured production-resolver records. It does not load or write a campaign. All three material treatments use one shared rendering function and one unchanged outcome fixture.

The default actor is Akira Ibara, Wind affinity, Silverleaf Stream, Medicinal Herb Gathering, Day 3, Stage 4/12. All three default exercises spend 6 chakra (77 → 71) and add 4 fatigue (0 → 4).

- Nature practice: permanent Wind nature proficiency 0 → 2, capped at 100.
- Known Wind Cutter: +3 technique XP; derived proficiency 8% → 21%. XP and proficiency are separate.
- Learning Focused Gust: 0 → 25 learning points; the technique is usable only at 100% learning.

Skipping spends and earns nothing. Continuing after a recorded practice or skip moves the sample to Stage 5, including the route marker. Participant selection changes affinity, resources and eligibility. This is a field activity, not a new repeatable training hub.

## Verification and delivery

Desktop review covers 1440×900 and 1280×800, all three exercise modes, preview and result bounds, resource costs, bottom actions, participant changes, Fire mastery/known restrictions, disabled Lightning, skip, continuation and reset. Canonical images must decode without fallback. The review must make no campaign storage writes or API mutations. These checks validate the sample, not a full gameplay regression run.

Drive review folder: https://drive.google.com/drive/folders/1d2NOF88Da1c-X0zqo231IkqqIcBxMVTr

The prior three-layout review stays available at `/design-reviews/elemental/`. This new comparison is separate at `/design-reviews/elemental-art/`. Production Elemental components remain unchanged. PR #38 stays draft and unmerged.

Next: obtain the user's choice of the new A, B, C or a specified combination. Implement that treatment in the actual Elemental activity while retaining the approved A layout and existing rules. Show the live before and in-game after inline, test real preview/result/reload behavior, update GitHub and Drive, and deliver the new Vercel preview before advancing to another screen.
