# 0014 — Codebase design: shared button style, one fake input, module splits

_Stage: draft — from the 0008 retro (user, 2026-11-27 and 2026-11-30); grill before it is built._
_Owner: uc4-ui (buttons, fake input), uc4-model (`storage/library.ts`, cost per edit); owner of `src/live/` to settle · Depends on: 0008 merged_

## Problem

Button styles repeat per component, so a look fix lands once per component. The fake MIDI input exists twice. Two
modules grew large over the 0008 steps, and no review of a single step shows that. Nothing here changes what the
user can do; buttons may look more alike.

## Design

1. **Shared button style.** 15 Svelte files style `button` themselves; the only shared stylesheet is
   `src/app/tokens.css` (tokens). Propose a few named variants (inventory first), with focus ring, hover, disabled,
   wrapping and size in one place, judged with `uc4-ui-design`. Include the hover fill on an accent row: it equals the
   row's background there, so Cancel's hover is near-invisible (reviewer, 2026-11-30).
2. **One `FakeInput`.** `src/app/devMidi.ts` and `tests/midi/fakeMidi.ts` each have one. They differ: the tests' also
   counts `open()` calls and listeners, sends raw data and allows a null name. Propose one class with the tests'
   extras, still never in a production build. Let `?midi=fake` also start
   unconnected or denied, so Connect can be browser-checked without a real port.
3. **Module splits**, with `codebase-design`: `src/live/session.ts` (580 lines) and `src/storage/library.ts` (1514).
4. **Module size as a branch-review point:** the reviewer names modules that grew across the branch.
5. **Cost per edit**, measured before anything is optimised. Architect, 2026-11-30, 300 edits and 200 undos on
   factory setups, in memory, idle Mac, run twice: 7.8 ms per edit, 7.4–7.5 ms per undo. uc4-model's separate
   timings (`save` 5–6 ms, `validate` 0.8 ms, warnings 0.7 ms) add up to more than one edit, so shares are unknown.

## Decisions

1. **Buttons and `FakeInput` belong to this plan** (user, 2026-11-30), together with the module splits (user, 2026-11-27).

## Open questions

1. Which button variants? Recommended: inventory the 15 files first, then decide from screenshots.
2. Where does the shared style live? Recommended: one stylesheet beside `tokens.css`, no new dependency.
3. Where does the one `FakeInput` live, given that production must not import it?
4. Split both modules, or only where a seam is clear? Recommended: only at a clear seam, no line limit.
5. Is 7.8 ms per edit worth work? Recommended: profile once; act only if the user can feel it.

## Steps

Written by `/to-tickets` after the grilling.

## Out of scope

Document shape, `schemaVersion`, engine interface and anything that sends MIDI.
