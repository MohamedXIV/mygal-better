# Computer and legacy messenger boundary

F0 extraction following the approved [digital-life design](DIGITAL_LIFE_DESIGN.md). Computer domain owns lazy initialization and partial-save repair in the existing state.orion namespace, virtual files, mail read state, wallpaper, app catalog/resource calculations and commerce. The legacy messenger owns existing bilingual reply content, status, acknowledgement and day rollover; the runtime still advances clock and renders/plays audio. Existing app IDs, user-facing labels and save keys are unchanged. No reference project code imported.

Partial saves retain valid fields, unknown extensions, modified files and empty histories/mail. Missing known fields are restored on access. Empty mailbox has a safe UI state. Gig eligibility is rechecked in the domain before payment. Window manager, process lifecycle, boot sequence and DOM remain legacy. Existing messenger is deliberately still one-shot with immediate replies; no fake availability, typing or pending queue added in F0. Branding and Lumi reconciliation remain #30; N1 owns the new conversation mechanics.

Tests cover independent initialization, save migration, resource accounting, virtual files/mail/settings, upgrades, gig rewards/eligibility, legacy replies and rollover. Existing full browser smoke is required; it is not a comprehensive desktop UI test.

## MaxOS identity and current save contract

Issue #30 implementation: MaxOS, Knock, PostDesk and Horizon are now runtime labels and canonical IDs. The computer lives at state.maxos; CSS/DOM selectors use maxos and knock. Orion remains a fictional hardware brand, not an operating-system name. The development save schema is mygal.save.v3, with slot namespace mygal_save_v2_; previous slots are ignored, not deleted. Meta settings retain their independent key. Lumi has no mobile or messenger contact; arrival now includes a bilingual physical phone-discovery exchange. No new conversation scheduling or typing behavior in this change. The existing desktop shell is still in the runtime. See SAVE_POLICY.md.

## Desktop shell and transient window manager

The shell now owns the overlay, boot, desktop icons, Start menu, window rendering and taskbar in `src/computer/desktop-shell.js`. It delegates process identity, stacking, minimization, RAM limits and drag geometry to the DOM-free `window-manager.js`. The runtime still owns game pause/HUD/audio, current VM state and app contents. Stand Up retains open windows; Shut Down clears them. Neither window state nor the save schema is changed by this extraction. F0 still requires acceptance before any N1 conversation behavior.

## App presentation and end-to-end save evidence

`app-renderer.js` presents the seven existing apps through injected game services; the existing computer and messenger domain services still own mutations. Notepad sets the textarea value directly so bilingual text and literal entities round-trip as text. The browser acceptance path covers Stand Up, Shutdown and saved Notepad content after reloading and choosing Continue. No scheduling, narrative, dependency or save-schema changes.
