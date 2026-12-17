This is a real motion-capture walk, not hand-written joint angles.

Motion source: `source/Xbot.glb`, downloaded from https://threejs.org/examples/models/gltf/Xbot.glb (the file in the three.js examples, `examples/models/gltf/Xbot.glb`). It is a Mixamo character, X Bot, with Mixamo clips. The ones used here are `walk` (0.967 s) and `run` (0.7 s). The file also has `idle` and several poses. Files under three.js `examples/models` are not covered by the three.js MIT license. Mixamo lets you use the character and the clips in a project. It does not let you resell them as a stock library. The file is stored here so the render can be repeated without downloading it again.

Renderer: headless Chrome (WebGL) plus Three.js r170. `render/index.html` loads the GLB, plays the clip, and draws an orthographic view about 8 degrees off pure side, from the side where the chest and the toes point right, matching the helmet. The near side gets the key light. The far side falls into a cooler, darker toon step. The traveling hip motion is removed after each sample, and the vertical bob is kept. Eight frames are taken at even times through the clip, not including the end, so the loop matches the start. `render/capture.mjs` drives Chrome through puppeteer-core. `composite.py` packs the sheets.

The camera was turned 180 degrees around vertical from the first pass, still about 8 degrees off profile. The body now walks and runs toward screen-right, the same way the helmet faces. The helmet is seated on the neck bone so the collar meets the shoulders.

The body is the Xbot mesh with a toon ramp in the canon colors: armor white `#F0F0F4`, dark shadows toward `#242E3A` / `#0F1114`, a violet band `#C770D6` on the thighs, and a cyan rim `#52E0F8`. A dark back-face shell is the outline. The stock head is scaled down, and the canon helmet is pasted on the neck bone.

Head: cropped from `artifacts/rig-proof/grok-9/canon-profile-facing-right.png`, which is the left-facing profile on `canon/grok-9/grok-9-turnaround-v02.png` mirrored to face right. The crop is scaled once and only moved, so the visor does not change. Palette notes are on `canon/grok-9/grok-9-style-sheet-v02.png`.

Walk cells are 317×490. Run cells are 356×484. Playback is 120 ms a frame. The 86px GIF uses one scale for every frame, so the ground stays put. The 4× GIF is that scale times four, on a dark background.

Goblin and more actions: point the loader at another rigged GLB, or pass another clip name already in this file (`idle`, `run`, `sneak_pose`). The camera fit, the head paste, and the sheet packing do not need new joint numbers. A Goblin pass would swap the helmet crop and the toon colors.

Rough spots. This is still the Xbot body in GROK colors, not modeled chest plates and pauldrons. The violet reads as a thigh patch, not a thin stripe. The cyan rim is soft. Fingers stay busy at 86px. A little of the stock neck can sit under the helmet. The run proves a second clip falls out of the same script.
