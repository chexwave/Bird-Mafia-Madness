This is a real motion-capture walk, not hand-written joint angles.

Motion source: `source/Xbot.glb`, downloaded from https://threejs.org/examples/models/gltf/Xbot.glb (the file in the three.js examples, `examples/models/gltf/Xbot.glb`). It is a Mixamo character, X Bot, with Mixamo clips. The ones used here are `walk` (0.967 s) and `run` (0.7 s). The file also has `idle` and several poses. Files under three.js `examples/models` are not covered by the three.js MIT license. Mixamo lets you use the character and the clips in a project. It does not let you resell them as a stock library. The file is stored here so the render can be repeated without downloading it again.

Renderer: headless Chrome (WebGL) plus Three.js r170. `render/index.html` loads the GLB, plays the clip, and draws an orthographic view about 8 degrees off pure side, from the side where the chest and the toes point right, matching the helmet. The near side gets the key light. The far side falls into a cooler, darker toon step. The traveling hip motion is removed after each sample, and the vertical bob is kept. Eight frames are taken at even times through the clip, not including the end, so the loop matches the start. `render/capture.mjs` drives Chrome through puppeteer-core. `composite.py` packs the sheets.

The stock Xbot skin is hidden. The Mixamo skeleton still plays `walk` and `run`. Armor plates are parented to those bones, in centimeters of bone space, and each plate overlaps the next joint so a bend does not open a hole. Chest, waist, and pelvis are beveled white and dark blocks with cyan edge lines. Pauldrons sit on the shoulder bones. Arms are white with dark joint spheres and a dark fist instead of the stock fingers. Thighs carry a thin `#C770D6` stripe on the outer face. Shins have a cyan front line, and the boots are parented to the foot bones. A dark collar cylinder fills the neck under the helmet. The outline is a back-face shell pushed out along the normals.

The canon helmet is the same crop as before, about 14% smaller than the mannequin pass, scaled once and only moved. It sits on the collar.

Head: cropped from `artifacts/rig-proof/grok-9/canon-profile-facing-right.png`, which is the left-facing profile on `canon/grok-9/grok-9-turnaround-v02.png` mirrored to face right. The crop is scaled once and only moved, so the visor does not change. Palette notes are on `canon/grok-9/grok-9-style-sheet-v02.png`.

Walk cells are 281×430. Run cells are 324×437. Playback is 120 ms a frame. The 86px GIF uses one scale for every frame, so the ground stays put. The 4× GIF is that scale times four, on a dark background. `grok9-mocap-walk-mannequin-4x.gif` is the previous Xbot body. The compare GIF puts that on the left and this armor on the right.

Goblin and more actions: point the loader at another rigged GLB, or pass another clip name already in this file (`idle`, `run`, `sneak_pose`). The camera fit, the head paste, and the sheet packing do not need new joint numbers. A Goblin pass would swap the helmet crop and the toon colors.

Rough spots. The plates are simple beveled boxes on the Mixamo proportions, not a sculpt match of the turnaround. The chest reads as stacked blocks more than a single shell. The violet stripe is thin, and on the far leg the toon shadow darkens it. The run uses the same armor with no extra joint setup.
