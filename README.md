# Stickman Stories — cloud render (private)

Free GitHub Actions render for "The Last Train to the Moon" (Milo), composition `Hook`,
1800 frames / 60s / 30fps, rendered at scale 0.5 (540x960) in 12 parallel chunks of
150 frames, concurrency 4 per runner. Push to `main` (or run the workflow manually)
to render. Artifacts: `moon-chunk-XXXX` per chunk plus assembled `moon-full-540`.

Cast PNG art is stored as `.png.b64` text (exact bytes) and decoded in CI, because
the upload path used to seed this repo is UTF-8 only. No secrets in this repo.
