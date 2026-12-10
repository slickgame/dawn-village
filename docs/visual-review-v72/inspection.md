# v72 materials visual inspection

Inspected all fourteen original-art captures from artifact **10865676454**, workflow **36138710846**, source **6b7bfdda69fd5719fd7a92ebe8770d3e5ac06c7c**. PNG originals remain in the workflow artifact; the committed WebP copies preserve their dimensions. No game artwork was replaced or generated.

| View | Captures | Inspection |
| --- | --- | --- |
| Dust Marker | 1440, 768, 390 | Zero damage, actual sachet cost, two-turn cooldown, projectile bonus and Water counter are legible. Details and confirmation buttons fit. Original battlefield and characters retained. |
| Paper Skitter | 1440, 768, 390 | Zero damage, chakra and prop cost, 35% next-attack penalty and Clear Sight counter visible. Phone fact rows wrap without clipping. |
| Bitterleaf Flick | 1440, 768, 390 | Restrained damage, packet cost, three-turn cooldown and Poison counter visible. Tablet command name wraps legibly; phone confirmation remains accessible. |
| Workshop overview | 1440, 768, 390 | Prices, village stock, preparation/packing explanation and existing Field Service navigation are readable. Phone uses normal scrolling. |
| Phone study | 390 | Full Bitterleaf lesson text, 75/100 progress and entire study button visible inside the scrolling content panel. Existing Herbal Irritant section remains below. |
| Phone learned/reload | 390 | 100/100 progress, disabled study button and Already learned message visible after reopening. |

The seventeen automated checks cover nine previews without horizontal overflow or clipped command facts; three actual action confirmations and reloads; three workshop widths; explicit full visibility of the phone study button; and paid learning, all three material purchases, reload persistence and unchanged quest leaves. No browser errors were recorded.

The initial run found real damage added to Dust Marker by the public weapon-balance decorator. That was corrected and guarded by a public-pipeline regression. The next capture pass exposed only an element-screenshot limitation inside a scrolling ancestor. The final script scrolls and captures the actual phone viewport rather than pretending the entire tall article is simultaneously visible. The fourteen images above are from the final source.

These fixed fixtures verify display, selected commands and persistence. They do not establish encounter frequency, learning pace or final economic balance. See the batch review and final workflow record for the broader validation result.
