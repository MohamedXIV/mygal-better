# Computer and legacy messenger boundary

F0 extraction following the approved [digital-life design](DIGITAL_LIFE_DESIGN.md). Computer domain owns lazy initialization and partial-save repair in the existing state.orion namespace, virtual files, mail read state, wallpaper, app catalog/resource calculations and commerce. The legacy messenger owns existing bilingual reply content, status, acknowledgement and day rollover; the runtime still advances clock and renders/plays audio. Existing app IDs, user-facing labels and save keys are unchanged. No reference project code imported.

Partial saves retain valid fields, unknown extensions, modified files and empty histories/mail. Missing known fields are restored on access. Empty mailbox has a safe UI state. Gig eligibility is rechecked in the domain before payment. Window manager, process lifecycle, boot sequence and DOM remain legacy. Existing messenger is deliberately still one-shot with immediate replies; no fake availability, typing or pending queue added in F0. Branding and Lumi reconciliation remain #30; N1 owns the new conversation mechanics.

Tests cover independent initialization, save migration, resource accounting, virtual files/mail/settings, upgrades, gig rewards/eligibility, legacy replies and rollover. Existing full browser smoke is required; it is not a comprehensive desktop UI test.
