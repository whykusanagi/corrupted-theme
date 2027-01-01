# Corrupted Theme visual direction

Draft for whyKusanagi’s review · December 2026

**Information fighting its way through a damaged terminal** is the defining image. At a glance the viewer should see a signal, a fault and a recovery. A title can arrive as a buffer of broken characters, slip across a few lines, then resolve into sharp type. Once the message lands, let it hold.

## Choose the treatment by subject

| Subject | Keep recognizable | Where to add depth | Where to stop |
| --- | --- | --- | --- |
| Terminal text and UI | Monospaced rhythm, block cursor, kana, thin rules, rose and violet | Small displaced bands, a moving scan crest, a brief color split at the active edge | Keep the settled face sharp. One cursor per typing surface. Avoid a constant white halo. |
| Terminal scenes | Build the silhouette from box characters, block shading and gaps in the grid. Ominous Temple is the approved reference for terminal scenes. Keep the crosses on its spire and facade inverted. | Let rows decode in sequence and slip by whole character widths. Use a faint glow around bright cells. | Hide the prompt and text trails. The scene should still read as terminal art. |
| Shatter and impact | Quantized breakup, interrupted rows, asymmetric fragments | Let stepped strips and glyphs share the same outward motion as reflective shards | Start Shatter Grid and Combat Shatter at `terminalMix: 0.65`. Compare 0, 0.65 and 1 with a fixed seed. |
| Particles and flares | Distinct silhouettes, reticles, sparse symbols | Vary depth, velocity and brightness. Put a fine bright core inside a wider, dimmer falloff. | Leave negative space around type. A short accent should decay to transparent. |
| Progress, maps and audio | Accurate values, ticks, topology, linework and a clear legend | Light the moving edge and give the active channel precedence. | A completed bar must read 100%. Keep quiet data quiet. Static diagrams can stay still. |
| Art and stream overlays | Artwork, title safe area and the user’s message | Separate planes with edge light and a dark backing local to the type | Fit the host in portrait and landscape. Preserve the subject and allow the art to breathe. |
| Abyss | Ink erosion, dissolving crosses, eclipse silhouette, sigils, filaments | Material response, light spill, parallax, cooling embers and turbulence | Preserve the cinematic treatment. Use the cross and eclipse as references for light and motion. |

## How to judge a change

1. Lock the inputs. Render both revisions with the same artwork, seed, clock, scale, stage and background. Name the component and baseline. Check onset, peak, reading hold and exit in motion.
2. Inspect at output size. Find the focal point in the first second. Read the title through the last beat. Look for clipped corners, muddy glyphs, synchronized noise, off-center overlays and seams when playback repeats.
3. Check behavior with a shorter duration, a small host, reduced motion, repeated seeks and stop followed by replay where supported. Preserve public controls and deterministic inputs. Verify that teardown removes owned work.
4. Measure on the same hardware. Record frame intervals separately from draw time. Watch full-frame readbacks, per-glyph blur and work that continues after removal.
5. Keep review groups independently reversible. Record the baseline, commit, exact time and desired change. Use a targeted revision or revert a reviewed group. Keep other work intact.

## Review and release

Only whyKusanagi approves the look. Render coverage and automated checks are supporting evidence. Keep the next minor version unassigned until the full inventory has been reviewed. Decide publication and downstream adoption separately after that review.
