# Coins Roll Back — cloud v2 (BridgeShort reference lock)
What-If (3) + 2D Stickman (6) ONLY. Flat 2D bean-head characters in a detailed lit 3D
market town, exactly the BridgeShort cloud example version: ink pass, lens-blur DOF,
emissive bloom, NEUTRAL tone map + grade, camera glides/rolls/push-ins, day->golden->dusk.
Templates reused from claude-animated-example bridge (MIT, Mr omi): ink, lensblur, grade,
paint, build, toon, lights, shade, cardshade. Original cast/story (Leo, lady, runner,
old lady, baker, kid, orange cat). 60s, 1800f, 1080x1920 comp, render --scale=0.5 = 540x960.
Clean 1-word captions (no punctuation) + COINS counter (0->1@45.4s->2@46.3->3@48.1->4/5/6@50.9-51.5).
Voice: narration.txt ready for en-US-GuyNeural -4% (edge-tts). The remote Cone workflow has
NO voice/music step, so voice+music mux after download: scripts/make_audio.py (original synth
bed) + edge-tts voice, loudnorm -15 LUFS, re-sync captions to voice timings if needed.
Dispatch: Actions -> Cone cloud render -> entry coins-roll-back/src/index.ts,
composition CoinsRollBack, total_frames 1800. Artifact cone-video (cone.mp4), 12 chunks x 150f.
