# Extension Subsystem

This folder is the Chrome MV3 extension source.

## Files

- `manifest.json` wires permissions, icons, options UI, background worker, and
  content scripts.
- `background.js` owns toolbar-click branching, settings lookup, background
  runtime calls, and message brokering.
- `content.js` extracts page content, injects the overlay, handles image-region
  selection, and sends runtime requests to the background worker.
- `options.html`, `options.css`, and `options.js` own provider/model/theme
  settings.
- `overlay.css` styles the in-page visual browser overlay.
- `runtime/` contains reusable runtime modules; read `runtime/AGENTS.md` before
  changing those files.

## Behavior Rules

- Keep the toolbar action popup-free. A click starts generation when settings
  are complete and opens the options page when required settings are missing.
- The settings page is Chrome `options_ui`, not a toolbar popup.
- Store settings under `genternetImageSettings` in `chrome.storage.local`.
- Store temporary toolbar-to-options handoff state in `chrome.storage.session`.
- Keep LLM model/base/key fields separate from image provider/model/key fields.
- Keep user keys local-only. Do not place real keys in defaults, tests,
  screenshots, docs, or bundled assets.
- Content scripts must not call providers directly from the page origin. Runtime
  calls go through `background.js`.
- Keep the overlay source chip abbreviated as `host/.../tail` while preserving
  the full URL in a tooltip or equivalent secondary surface.
- The selected-region debug panel must stay hidden when debug mode is disabled.

## Chrome Store Boundary

The source extension is public here, but Web Store packaging is a separate
track. Do not add store listing copy, screenshots, signed packages, release
channels, or developer account notes to this folder unless the user explicitly
marks them public.

Before store packaging, review `manifest.json` permissions and host permissions
for the store submission. Do not weaken local privacy defaults just to simplify
review.

## Checks

For static/runtime checks:

```sh
npm run check
```

For browser QA, reload the unpacked extension from this `extension/` folder and
test overview generation, region focus generation, and overlay back/forward
history on `test-stand/`.
