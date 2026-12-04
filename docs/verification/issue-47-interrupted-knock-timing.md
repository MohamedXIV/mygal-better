# N2 #47 — Interruption-aware reply timing

An unfinished Roxy Knock turn needs five available world minutes. Before either normal clock advancement or overnight sleep, integrate the canonical pending deadline across the current activity schedule. Offline, away, busy, and explicit session pause postpone the deadline; completed drafts retain readiness but delivery still requires live access. Use existing notBefore, preserving pending id, history, schema and restore semantics. Save clock and changed deadline together. No wall clock, per-letter simulation, runtime AI or new dependencies. No changes to SMS or Lumi.

Example: send at 11:58, compose two minutes, leave at 12:00, return at 17:00 with three composing minutes remaining. Earliest delivery 17:03. Existing destination-time delivery means a completed draft can wait until the next available sampled sync; this is not full historical event replay. Current schedule boundaries are whole hours; story facts/appointment remain fixed within each advance. Existing saves cannot reconstruct offline time prior to this change.

Tests cover save/reload during an interruption, overnight and partitioned advances, completed drafts, paused turns, engine integration and real browser offline-to-composing transition. CI pending. Authored deferral/expiry of open conversations and other character channels are separate follow-ups.

First CI (4906ba0): 140/140 unit tests, build and security passed. Browser smoke reached the organic outreach assertion but a partial Arabic text locator also matched the alternate earlier day reply selected with the changed timing seed. Corrected the locator to the complete outreach text and added a canonical message-ID uniqueness check after reload. Combined verification pending.
