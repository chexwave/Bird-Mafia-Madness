# Cut-out puppet proof

Proof only. Nothing here replaces the live sprites or changes game code. Sheets are baked from the canon lock art and left under `artifacts/rig-proof/` for review.

Regenerate with `python3 artifacts/rig-proof/build_rig.py`. No image generator was used. Every opaque head pixel is the canon crop, checked after the sheet is mirrored.

## What was cut

Both lock profiles face left:

- GROK-9: the PROFILE figure on `canon/grok-9/grok-9-turnaround-v02.png`
- Goblin: the lower right figure on `canon/goblin/chaos-goblin-360-turnaround.jpg` (the master). The style sheet marked DRAFT was not used.

The other right-column goblin profile faces the same way, so there is no right-facing profile to cut. Delivery frames are a horizontal mirror of that crop so the sheets face right, which is what the engine draws before it flips for left.

Parts are head, torso, upper arm, forearm, hand, thigh, shin, and foot. The profile shows one arm and one leg. The far pair is that same crop, drawn behind. Where the hand covers the thigh, the hidden pixels are extended from nearby low-chroma canon pixels (armor white, black cloth), not a new drawing. Neon stripes are not used as the fill source, so they do not smear across the hole.

The head is never rotated or scaled. It is pasted in whole pixels after cleanup, so cleanup cannot repaint the face. GROK-9’s visor stays the cyan slit from the crop. Goblin’s hair, ear, and face stay the crop. The chest wordmark and sine wave are on the front plate, which this profile does not show, so they were not invented onto the side.

## Sheets

Each action is a 2×2 grid, row-major, real alpha, shared scale, soles on one baseline, empty margin:

- `grok-9/idle-sheet.png`, `grok-9/run-sheet.png`
- `goblin/idle-sheet.png`, `goblin/run-sheet.png`

Also per character: `parts-sheet.png`, `part-map.png`, `parts/*.png`, `raw/` (hard cuts), `cleaned/`, `compare-canon.png`, `ingame-preview.png`, `head-lock.json`.

Idle is one angle. Frame 0 is the canon stance. The other three lift the head a few pixels and sway the arms. The legs stay planted. Nothing spins.

The run is four frames: stride, passing, opposite stride, passing. Torso and head stay at the canon angle so those pixels are not resampled. Only the limbs rotate.

## Checks

Head interior pixels versus the mirrored canon crop: **0 mismatches** on all 16 frames (idle and run, both characters). GROK-9 head is 48,942 pixels. Goblin head is 21,330.

Rest pose against the profile, mean absolute RGB on the body: **0.47** for GROK-9, **0.87** for Goblin. That is the edge matte and joint overlap, not a redraw.

Every frame is height-limited in the 84×86 slot (`content width / height` stays under 84/86). The widest GROK-9 run frame is about 0.72. The engine scales by height, so the run does not shrink against the idle. Feet share a baseline inside each sheet. `imageSmoothingEnabled` is left false: the preview nearest-filters into the 84×86 slot, then nearest-scales that slot to 33×34 (~34px tall, the player height when a 960-wide view sits on a phone).

## What worked

- Idle holds the lock. Side by side with the profile, GROK-9’s helmet, visor, and armor read as the same painting, and Goblin’s hair, ear, face, jacket, and shoes do too.
- The idle does not turn through front and three-quarter views. The live GROK-9 idle still does.
- A stride is readable at 84×86 and at the magnified 34px view. The visor and the goblin hair survive that downsample; fine panel lines alias, same as the current live sheets.
- Facing is right on every frame.

## Where it drifts

- The mirror flips the painting. Goblin’s neon streak and GROK-9’s visor move to the other side of the head. That is the same flip the engine already applies with `scale(-1, 1)`. It is not a new face.
- The far arm and far leg are copies. They keep the near-side highlights, so depth does not relight them. Opposite contacts look alike in a still, because both limbs are the same crop. Played in order they still alternate.
- Big bends open wedges at the hip, knee, and ankle. Joint discs grown from each part’s own pixels shrink them and do not close them. GROK-9’s forward boot can sit a little off the shin. Goblin’s knee shows a small gray notch.
- Goblin’s forearm on the profile is only a short cuff. Bending it turned into a rectangle, so the sleeve and hand swing as one piece. The swinging sleeve still looks cut, especially the ribbed hem.
- The hidden thigh under the hand is a fill, not a second photo of that thigh. It is covered at rest and peeks out on a stride.
- Highlights are painted on the limb and rotate with it. There is no relight.
- The idle breath is real on the sheet and mostly cancelled in game. The engine tight-crops every frame and scales it to the slot, so a few pixels of head lift do not survive.

## What the other actions would take

Same cutter, once a profile exists. Do not free-generate the head.

**Jump.** Four poses from these parts: crouch, rise, apex, fall. Keep the head as a translation. Air time will not show in the current engine, because the tight crop pins every frame’s lowest pixel to the bottom of the slot and rescales the body. A jump needs the engine to stop per-frame tight-crop, or the sheet has to keep a constant opaque height (which erases the hop).

**Attack.** GROK-9’s never-list forbids a new weapon, cape, or prop. An attack is an arm pose from this same arm crop (a punch), not a new object. Wide poses can push the frame toward the slot’s width limit and shrink the body. Keep the opaque box tall.

**Hurt.** A recoil can be a short translation. Rotating the torso resamples the chest and is the first place identity slips. The head should stay untilted.

**Birds and bosses.** There is no profile lock for them in `canon/`. The same hard rule applies: do not invent the head. A Don Corvone or bird pass starts by locking a profile (or a three-quarter view, and deriving any missing limb from the nearest locked view). After that, the script’s shape applies: cut, duplicate the occluded limb instead of drawing a new one, paste the head in whole pixels, bake 2×2, and reject any frame whose head interior no longer matches the crop.

A production pass on these two heroes would still want hand-placed joint caps, a true far-side limb if a opposite profile is ever locked, and an engine change so jump air and idle bob are not cropped away.
