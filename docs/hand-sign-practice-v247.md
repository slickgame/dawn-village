# Hand-sign Practice — Shelter Ledger v247

Implemented v247. Local validation is below; the exact published commit and hosted verification are recorded in the Drive release archive. Confirm that record before claiming delivery. PR #38 remains draft and unmerged.

The real route activity combines A’s scene-and-ledger composition with C’s visible, separate participant selection cards. The three drills have distinct illustrations. The selected drill is visibly highlighted, and the selected shinobi appear beneath the rain shelter. Paired practice keeps the space between the two characters clear; there is no floating center icon.

## Artwork and shared appearance

The three drills have different illustrations: a calm clasp for Keep the rhythm, a sharp central seal with fast-sequence motion for Push the sequence, and two separate complete seals for Practice together. The user’s second legacy screenshot defines the physical hand form. Original PNGs and exact prompts are preserved.

All ten curated field poses have corrected intertwined hands while preserving character identity, clothing and source framing. The versioned appearance resolver serves Hand-sign Practice, Elemental Development and Squad Instruction consistently. Failed new-pose loads fall back to the appropriate neutral portrait; criticized legacy hand art is not a fallback. Rear combat frames remain separate. Original field-pose files are retained unchanged.

Canonical deliveries are under `public/images/hand-sign-practice/v247/`: ten `poses/{artId}.webp`, three `icons/{steady,push,pair}.webp` and the approved `rain-shelter.webp`. Poses are at most 1100 pixels high. Icon limits are 384 pixels for steady/push and 512 for pair. Quality-96 WebP deliveries preserve the exact resampled alpha; the reused shelter is unchanged. All fourteen deliveries total 2,769,530 bytes.

## Existing gameplay and saved results

The existing hand-sign resolver, progression, balance and campaign schema are unchanged. Keep the rhythm earns its actual capped speed increase with light fatigue. Push the sequence forecasts a range and reports the seeded outcome actually earned. Practice together shows each participant’s gain and fatigue; rapport appears only when the existing relationship rules award it. Chakra remains unchanged.

Eligibility, the 100-point cap, injuries and maximum possible fatigue remain enforced. The twelve-stage rail reads real route progress. Confirmation permits one commitment per stop. The saved receipt keeps the original before/after values and actual fatigue costs; reload and resume do not spend again. Continue onward skips without gains or costs. The existing mission menu retains pause, withdrawal and Bingo Book.

## Preview and evidence

Actual-activity preview: [Hand-sign Practice v247](https://dawn-village-playtest.vercel.app/?preview=mission-preparation&step=route&activity=hands&v=247). The disposable sample reaches a legal authored hands stop through the existing route APIs and does not load or write campaign saves. Real campaign persistence is tested separately.

[Full-size evidence viewer](https://dawn-village-playtest.vercel.app/design-reviews/hand-sign-v247-evidence/view.html?image=after). Every chat image is visible inline and clickable for fullscreen or full-size viewing, with a hosted fallback when native fullscreen is unavailable.

## Local validation

- 77 route, gameplay and presentation tests passed.
- 18 actual browser cases passed across the three drills and desktop sizes.
- Four field-pose transform checks passed.
- Production build and the unresolved-LFS-pointer check passed.
- All fourteen deliveries decode, source PNGs remain unchanged, and all ten historical field-pose hashes are preserved.

Exact deployment and hosted verification are recorded in the [Drive release archive](https://drive.google.com/drive/folders/10lEKf-O50L-otnJaBjsiVctuN-X50K9Z); confirm there before claiming delivery.

## Next visual review

Sparring / A Friendly Bout still uses its existing dedicated `sparring-bout.css` presentation and stance artwork. The next review is three distinct desktop concepts for that activity, preserving its current mechanics and requiring a concept choice before implementation.
