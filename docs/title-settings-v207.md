# Title Settings with menu preview

The visual review selected concept C for the Settings dialog. The wide dialog places two preference rows beside a preview of the title menu. Both rows show an explicit On or Off state plus a short description. The panel uses a generated indigo paper texture under its inset frame. The preview reuses Dawn Village’s gate art and gold title highlight.

- Larger menu text updates the preview and the title menu immediately.
- Reduce menu motion makes the preview highlight move without a transition. The preview also respects the operating system’s reduced-motion preference.
- Move highlight switches the selected preview row. It works without changing the saved settings or entering a campaign.

The dialog uses the existing local preference key and native modal focus behavior. Done, Close, and Escape return focus to Settings on the title menu. At narrow widths the preview stacks below the controls and the dialog scrolls vertically when required.

The selected 1600 × 1000 reference and the corresponding desktop capture use the same art and both preferences off. The initial visual comparison identified heading letter spacing, the close glyph, and brush rendering as the remaining mismatches. The release corrects those details. Typography uses C059 and Nimbus Sans where installed, with Georgia and Arial fallbacks.

The next review starts with Load Game and then New Game confirmation. Capture both with an existing campaign so the save actions and warning can be compared in context.
