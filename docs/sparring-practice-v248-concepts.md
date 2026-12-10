# Sparring / A Friendly Bout — v248 desktop concepts

Three static desktop concepts refine the existing mission-route Sparring screen. The user has not selected a new direction. The actual game remains the approved v247 implementation; this review changes no gameplay, campaign saves, progression or balance. PR #38 stays draft and unmerged.

Review: https://dawn-village-playtest.vercel.app/design-reviews/sparring-practice/

| Concept | Presentation | Direct review |
| --- | --- | --- |
| A — Riverside Ledger | Facing training scene beside a compact decision and growth ledger | [A](https://dawn-village-playtest.vercel.app/design-reviews/sparring-practice/a-ledger.html) |
| B — Bout Folio | Bound parchment pages, clear participants and controlled practice choices | [B](https://dawn-village-playtest.vercel.app/design-reviews/sparring-practice/b-folio.html) |
| C — Duel Pavilion | Broad veranda scene with separate command and outcome rails | [C](https://dawn-village-playtest.vercel.app/design-reviews/sparring-practice/c-pavilion.html) |

## What is being reviewed

Keep the two selected shinobi and all three exercises legible at 1440×900 and 1280×800. Use existing Silverleaf panorama and independent transparent Taijutsu guards, aged brass, navy lacquer, plum cloth, parchment and jade brush accents. The space between paired characters stays clear of a floating emblem.

Technical sparring, harder sparring and Jōnin-coached practice have three distinct transparent illustrations: controlled crossed bracers, a driving fist and an instructor’s footwork folio. Optional Nobu, Marek and Kiko guard variants are used only in these static concepts. Their original game assets remain unchanged. Apparent colored bands exposed by the raw image viewer are hidden RGB in alpha-zero pixels and do not show in normal browser composition; the variants are optional art polish, not a fix for a runtime corruption bug.

The earlier Riverside Bout Concept A was already approved and implemented on November 25 at commit 7f615006109d09abe6997aa1c05545f433489712. These concepts reopen only its presentation. See the [prior approval record](https://drive.google.com/file/d/1XQ9L34Pst-26TIHoTKHRSQGGgxzfHSCa/view?usp=drivesdk).

## Mechanics represented

| Exercise | Achievable progress | Fatigue | Risk and eligibility |
| --- | --- | --- | --- |
| Technical | Up to +2 Taijutsu proficiency each | +4 each | Two distinct eligible Genin; no injury risk |
| Harder | +1–4 Taijutsu proficiency each | +6–8 each | Two distinct eligible Genin; 20% glancing-hit chance per student, costing 3% max HP rounded up; no lasting injury |
| Coached | Learner up to +3 Taijutsu proficiency | Learner +3, coach +2 | Deployed qualified Jōnin who is more proficient than the learner |

All gains respect caps. Fatigue capacity and possible HP loss remain binding, and no chakra is spent. Forecasts use real preview data and distinguish ranges from saved values. Subsequent gameplay integration must show committed gains, costs, HP changes and any existing teaching, breakthrough or relationship records in saved results, without inventing new rewards. Skip spends and earns nothing.

The static review does not invoke campaign persistence or write gameplay state. Participant selection and exercise switching are local review interactions. Preserve the real twelve-stage mission route and mission menu in any subsequent approved integration. Opening-campaign standalone training remains paused.

## Review and verification

Show all three concepts directly as inline chat images; each image itself must open fullscreen or a hosted full-size viewer. Include current Vercel links and say what comes next after every update.

Final image freeze, browser/viewer checks, exact publication commit and hosted verification are recorded in the [concept review archive](https://drive.google.com/drive/folders/12TUFuA4br4-qz0di2lGz_5Wz7ofHHKiD). Verify that record before claiming a public deployment passed. Generated originals and exact prompts are retained there; live game artwork and historical approvals are preserved.

Next: the user chooses A, B, C or a clearly stated combination. Then implement that approved presentation against the real Sparring resolver and compare actual hosted before, after and saved-result images. Do not treat publication of static concepts as approval or delivery of gameplay v248.

