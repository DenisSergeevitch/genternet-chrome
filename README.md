# Genternet Visual Browser

Genternet is a local-first Chrome MV3 extension that turns the current web page
into a standalone infographic briefing. The generated image is the primary
reading surface: it should explain the page, preserve source grounding, and let
the user drill deeper by clicking or dragging regions of the image.

This folder is the `genternet-chrome` public repo staging area. It contains the
open source runtime surface only:

- `extension/` - the Chrome extension source.
- `extension/runtime/` - background runtime modules for prompts, schemas, LLM
  calls, image-provider adapters, and session state.
- `tests/` - Node checks for settings, adapters, package boundaries, and prompt
  contract regressions.
- `test-stand/` - a static local fixture site for repeatable extension QA.
- `docs/` - architecture and publishing-track notes.

The Chrome Web Store plugin/extension release is intentionally a separate
track. Store listing copy, screenshots, packed release artifacts, developer
account notes, signing/release metadata, and channel rollout material should not
be committed here unless they are explicitly meant to be public.

## What It Does

1. The content script extracts URL-preserving Markdown from the rendered browser
   DOM, plus title, visible text, links, and safe theme guidance.
2. The background service worker normalizes the payload and asks a
   user-configured OpenAI-compatible LLM for structured infographic data.
3. The selected image provider generates a 4:3 infographic image.
4. The overlay renders that image over the active page.
5. Clicking or dragging a region asks the runtime for a focused follow-up image
   using the same source page and session context.

The normal runtime is JavaScript inside the extension. No Python server is
required for extension use.

## Privacy Model

Genternet is bring-your-own-key software. User provider keys are stored in
`chrome.storage.local` through the extension options page. Do not store keys in
`chrome.storage.sync`, source files, docs, screenshots, fixtures, or committed
environment files.

When the user starts generation, the extension sends extracted page content and
generated prompts to the LLM/image providers configured by that user. It does
not route through a Genternet-hosted service in this public runtime. Users
should not run generation on sensitive pages unless they are comfortable sending
that page content to their selected providers.

The extension currently supports these image-provider adapters:

- `xai`
- `replicate`
- `fal`
- `openai-images`

The default LLM configuration is Gemini through Google's OpenAI-compatible
endpoint:

```text
https://generativelanguage.googleapis.com/v1beta/openai
gemini-3.1-flash-lite-preview
```

The default image configuration is direct xAI Images:

```text
https://api.x.ai/v1
grok-imagine-image
```

## Quick Start

Run the static and unit checks:

```sh
npm run check
```

Load the unpacked extension:

1. Open `chrome://extensions`.
2. Enable Developer mode.
3. Click "Load unpacked".
4. Select the `extension/` folder from this repo.

Open a page and click the Genternet toolbar icon. If provider settings are not
saved yet, Chrome opens the Genternet options page. Save an OpenAI-compatible
LLM base URL/API key/model and an image provider API key/model, then click the
toolbar icon again.

## Local Test Stand

Serve the fixture site:

```sh
cd test-stand
python3 -m http.server 8777 --bind 127.0.0.1
```

Open `http://127.0.0.1:8777/`, then run the extension on the index page and
nested topic pages. Compare generated claims with `ground-truth.json`.

The important QA pass is not only that pages load. A passing extension flow
needs a generated overview image, generated focus image after region selection,
and exact back/forward restoration of prior images without another provider
call.

## Public Repo Boundary

This public folder should not include:

- private `.env` files or real provider keys
- `.venv/`, `node_modules/`, caches, or local browser profiles
- `txt2img/` model-ranking labs, generated images, `runs/`, candidate JSON, or
  ranking HTML
- Chrome Web Store listing assets and release-channel notes unless they are
  deliberately public
- packed `.crx`, `.zip`, or signed release artifacts

## License

MIT.
