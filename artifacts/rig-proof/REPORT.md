# Cut-out puppet proof

Proof only. Nothing here replaces the live sprites or changes game code. Sheets are baked from the canon lock art and left under `artifacts/rig-proof/` for review.

Regenerate with `python3 artifacts/rig-proof/build_rig.py`. No image generator was used. Every opaque head pixel is the canon crop, checked after the sheet is mirrored.

## What was cut

Both lock profiles face left:

- GROK-9: the PROFILE figure on `canon/grok-9/grok-9-turnaround-v02.png`
- Goblin: the lower right figure on `canon/goblin/chaos-goblin-360-turnaround.jpg` (the master). The style sheet marked DRAFT was not used.

Delivery frames are a horizontal mirror so the sheets face right. The head is pasted in whole pixels and is never rotated. The far arm and far leg are the same crop, drawn behind at 74% brightness so the near limb reads in front.

## Locomotion

The cycles are the standard keys, not angles picked by eye. Each foot has a plant point in world space. The hip travels at a constant step while that point stays fixed, so a planted foot rolls (heel, flat, toe) instead of sliding. The free leg is solved with two-bone IK, knee bending backward. The boot only rolls a little relative to the shin, so it stays on the calf.

Walk, eight frames: contact, down, passing, up, then the other leg. Hips dip on the down key and rise on the up key. The torso leans a few degrees toward the direction of travel and rocks slightly against the arms. The head takes only a small part of that dip, as a translation, and stays untilted.

Run, eight frames: contact, recoil, passing, flight, then the other leg. The torso holds a forward lean. The arms stay bent and pump opposite the legs. On the flight key both feet leave the ground.

## Sheets and previews

Per character, under `artifacts/rig-proof/grok-9/` and `goblin/`:

- `idle-sheet.png` — 2×2 breath
- `walk-sheet.png` — 2×2 the current engine can play: contact, passing, contact, passing
- `walk-8-strip.png`, `walk-8-grid.png` — the full eight keys (strip, and a 4×2 grid)
- `run-sheet.png` — 2×2: contact, flight, contact, flight
- `run-8-strip.png`, `run-8-grid.png`
- `cleaned/walk-0.png` … `walk-7.png`, same for `run-` and `idle-`
- `raw/` — the same poses before joint caps and the halo pass
- `compare-canon.png`, `compare-run.png`
- `ingame-preview-idle.png`, `ingame-preview-walk.png`, `ingame-preview-run.png`
- `idle-ingame.gif`, `walk-ingame.gif`, `run-ingame.gif` and the matching `*-4x.gif`

The GIFs are nearest-neighbor at about 86px of body height, and again at 4×, with the rig on the left and the current live sprite on the right. There is no live walk sheet, so the walk GIF is paired with the live run. The ground line is kept, so a dip or a flight frame stays visible. The engine’s own drawer would tight-crop each frame and pin every sole to the bottom of the slot, which erases that.

## What the engine would need for eight frames

`prepHeroSheet` and `drawSpriteSheet` in `src/game/engine.ts` hardcode `cols = 2` and `rows = 2`. The frame index wraps inside those four cells. An eight-frame sheet needs `cols = 4, rows = 2` (the grid files) or `cols = 8, rows = 1` (the strips), and the animator has to step `frame` through 0..7 instead of 0..3. Until that changes, the 2×2 sheets are the ones the game can play. Even then, the per-frame tight crop scales each cell to the 84×86 slot and bottom-aligns it, so flight and the walk dip will not read unless that crop is replaced with one shared scale and a shared ground line.

## Checks

Head interior versus the mirrored canon crop: **0 mismatches** on every frame. That is 4 idle, 8 walk, and 8 run, for both characters. GROK-9’s head is 48,942 pixels. Goblin’s is 21,330.

The idle rest frame is no longer a near-exact copy of the profile. Stripping the pale rim changes the edge pixels, so the mean absolute RGB on the body is about 19 for GROK-9 and 22 for Goblin. The interior of the head is not part of that change.

## What improved

- The walk is a contact → down → passing → up cycle, and the other foot leads on the next four frames. The run leans forward, pumps bent arms, and leaves the ground.
- Feet are solved from planted points, so the support foot travels backward under the hip instead of skating.
- The boot rolls a few degrees on the shin instead of twisting off it.
- Joint caps are filled with the nearby limb color. Deep bends still show a seam, but the open white wedges are smaller.
- The light rim is stripped: partial alpha is dropped, and a pale edge pixel is replaced with the color just inside it. The head interior is not part of that pass.
- The far limbs are darker.
- Goblin’s cuff is part of the sleeve, and the hand is tucked up into the hem so the swing is one arm instead of a separate rectangle.
- Idle still breathes: the head lifts and the arm sways, feet planted, one angle.

## What is still rough

- A hard bend still shows a seam at the knee and sometimes the ankle. The cap covers the hole; it does not redraw a smooth joint.
- The head stays untilted while the torso leans, so the collar can step a few pixels on the down pose. Rotating the head would close it and would also break the crop lock.
- Hip counter-rotation is only a small torso rock. There is one hip pivot, so the two sides of the pelvis cannot twist against each other.
- Both legs are the same painting. The far one is only darker, not a true far-side view.
- Goblin’s sleeve is still a profile cut. It swings as a unit, and the hem is rounder, but it is not a bending elbow.
- The idle breath is a translation of the head. In the current engine it mostly disappears, because each frame is tight-cropped to the slot.
