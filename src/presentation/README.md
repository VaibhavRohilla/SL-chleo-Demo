# `src/presentation/` — visuals, HUD, audio, boot, wins

**What belongs here:** Everything the player sees and hears — layout, spin feel preset, HUD shell, boot/loading, audio cues, and win overlay timing.

**Edit first:** `template.config.ts` — reel window, backgrounds, frame, masks, portrait/landscape profiles, spin feel preset.

**Also edit when needed:**
- `hud/` — commercial HUD layout, bet panel, paytable, settings, theme
- `audio.config.ts` — spin-feel audio cue keys (validated by doctor)
- `boot.config.ts` — bundle lists and boot/start screen defaults
- `winOverlay.config.ts` / `winTiming.config.ts` — win presentation tuning

**Do not put here:** Symbol ids, paytable, or reel strips — those belong in `src/game/slot.config.ts`.

**Avoid unless tuning wins/HUD deeply:** Low-level win timing constants unless you understand doctor alignment checks.
