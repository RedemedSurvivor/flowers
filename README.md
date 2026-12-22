# Afterglow · The Pocket Garden

A flower letter that opens in a golden field. The eye drops from a high sunlit meadow to petal height; peach and coral turn to indigo, the moon rises, and flying lights trace hearts and a final “for you” in the air. Original botanical textures, lights and code; no borrowed reel frames, soundtrack, external fonts, runtime downloads or tracking.

**Open `index.html`** directly after unzipping the complete directory. No Python, npm, server or installed app is required for visitors. For local development you may also run `python -m http.server 5500` and open `http://localhost:5500/`.

## Explore

- **Golden hour / Sunset / Moonrise**: jump to any light. The journey otherwise plays automatically, then lingers at night. Pause it with the top-right control. On reduced motion, the scene starts still and the light buttons change it without a camera animation.
- Drag gently to look around; tap a foreground flower to read its note. Direction keys change the light; Space on the field pauses or resumes. The field map button opens the type-art meadow. Escape or **Grow a bouquet** returns to the garden letter.
- **Seed**: water it to watch the pixel gardener pour, the stems rise and the buds unfold. **Bouquet**: tap an illustrated flower or its name for a note. **Open the meadow** revisits the flight. **Back to bouquet** returns from the flight.
- The ASCII meadow and the earlier illustrated map retain their eight selectable patches. The complete original is still at `classic.html`. `index.html#seed` opens straight to the seed. Sound is off initially; the original letter can play opt-in synthesized notes.

## Structure

- `afterglow.js`: perspective camera, planted world, procedural ground plane, lit botanical billboards, sky, stars and fireflies. WebGL 1 batches alpha sprites; Canvas 2D provides a software fallback. No third-party renderer required.
- `media/flora.js`, `media/extra.js`, `media/ground.js`: twelve original pre-rendered botanical specimens (including real-looking lilies, ranunculus, marigolds, roses, peonies, delphinium and cosmos) and a procedurally baked meadow texture, encoded as local WebP data URLs. This keeps the WebGL texture usable on the file:// protocol.
- `tools/bake_flowers.py`, `tools/bake_specimens.py`, `tools/bake_meadow.py`: optional Python/Pillow/NumPy art-preparation tools for the floral atlases and procedural terrain. Not required by the website.
- `afterglow.css`, `index.html`: responsive film controls and accessible dialog/focus management.
- `botanicals.js`, `field.js`, `field.css`: original vector prints, eight flower types, personal notes, ASCII characters, watering and sound.
- `classic.html`, `garden_intro.js`, `lily_bouquet.js`, `styles.css`: preserved original.
- `tests/smoke.py`: optional browser walkthrough. Set `CHROME_BIN` to a Chromium executable and run with Python Playwright. `FLOWERS_SHOTS=./shots` saves day/dusk/night evidence.

The approach was also informed by the creator’s Enchanted Bloom Garden design guide (flower-height arrival, wind, soft haze, near/far planting and the open path). The implementation and art are original, and do not include the guide or its source code. The field's visual reference was [Arpita’s reel](https://www.instagram.com/reel/DhAxt78RG4z/). The original ASCII letter drew inspiration from [@arimecoa’s bouquet](https://www.instagram.com/reel/De1IvFqSihx/), [a procedural seedling experiment](https://www.instagram.com/reel/DefhSsAoMJd/) and [a National Geographic flower time-lapse](https://www.youtube.com/watch?v=LjCzPp-MK48). This edition is an independent recreation, not the reel's original source.
