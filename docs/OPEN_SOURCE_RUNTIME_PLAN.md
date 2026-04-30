# Open Source Extension Runtime Migration Plan

## Goal

Remove Python from the shipped Genternet runtime and make the extension usable
as open source, bring-your-own-key software.

The target runtime is a Chrome MV3 extension where:

- page extraction stays in `extension/content.js`
- provider calls run in the extension background service worker
- user LLM and image provider keys are stored locally in Chrome storage
- `.env` values are used only by local tests and developer smoke runs
- evals, benchmark scripts, ranking pages, and generated image artifacts are not
  bundled into the extension

## Python Surface Status

Former runtime Python that has now been replaced by extension JavaScript:

- `server.py`: local HTTP API, payload normalization, session/context state,
  Gemini structured-output calls, provider-specific txt2img calls, fallback HTML
  fetch, same-origin link fetching, image download-to-data-URL conversion.
- `prompts.py`: overview and focus system prompts.

These files are no longer present in the runtime folder.

Dev-only Python to exclude from runtime:

- `txt2img/scripts/prunaai_txt2img_harness.py`
- `txt2img/scripts/fal_txt2img_harness.py`

The private-workspace `txt2img/` folder is an evaluation lab. It should not be
copied into this public repo, included in a Web Store/package bundle, or treated
as required runtime code.

## Target Settings Shape

Store settings in `chrome.storage.local` under `genternetImageSettings`. Do not
use `chrome.storage.sync` for secrets.

Planned shape:

```json
{
  "llm": {
    "provider": "openai-compatible",
    "baseUrl": "https://generativelanguage.googleapis.com/v1beta/openai",
    "apiKey": "user-owned-key",
    "model": "gemini-3.1-flash-lite-preview",
    "supportsJsonSchema": true,
    "supportsVision": true
  },
  "image": {
    "provider": "xai",
    "baseUrl": "https://api.x.ai/v1",
    "apiKey": "user-owned-key",
    "model": "grok-imagine-image"
  },
  "theme": {
    "mode": "default",
    "prompts": {}
  },
  "debugPanel": false
}
```

Compatibility requirement: continue accepting the old flat
`provider` / `model` / `modelName` image settings until existing users have
migrated.

## Phase 1 - LLM Python Removal

Replace Gemini-specific Python calls with an OpenAI-compatible adapter.

Implementation targets:

- Move `prompts.py` content into `extension/runtime/prompts.js`.
- Add JSON Schema definitions in `extension/runtime/schemas.js` for:
  - overview infographic response
  - focus response
- Add `extension/runtime/llm-openai-compatible.js`.
- Use `fetch`, not an SDK, so custom OpenAI-compatible base URLs work.
- Call `POST {baseUrl}/chat/completions`.
- Use `response_format: { type: "json_schema", json_schema: ... }` when
  `supportsJsonSchema` is enabled.
- Fall back to `response_format: { type: "json_object" }` plus strict prompt
  instructions when a provider is OpenAI-compatible but lacks JSON Schema mode.
- For focus crops, attach the `data:image/...` crop as an OpenAI-style
  multimodal `image_url` content item only when `supportsVision` is enabled.
- Parse the assistant message as JSON, validate required keys, and return the
  same normalized object shape the overlay expects today.

Removal gate:

- `server.py` and `prompts.py` are no longer present in the runtime folder.
- The extension can generate overview and focus prompts without starting
  `python server.py`.

## Phase 2 - txt2img Python Removal

Replace provider code currently inside `server.py` with extension background
provider adapters.

Implementation targets:

- Add `extension/runtime/image-providers.js`.
- Add provider adapters:
  - `extension/runtime/image/xai.js`
  - `extension/runtime/image/fal.js`
  - `extension/runtime/image/replicate.js`
  - optional `extension/runtime/image/openai-images.js`
- Route content-script requests through background messages, not direct
  page-origin `fetch`.
- Background service worker downloads provider image URLs and converts the image
  bytes to `data:` URLs before responding to the content script.
- Keep provider-specific queue/polling behavior isolated inside adapters.
- Keep model defaults in one shared JS module used by options, background, and
  content code.

Removal gate:

- Runtime generation does not use `txt2img/scripts/*.py`.
- Extension package checks prove no `.py`, `txt2img/data`, `txt2img/runs`, or
  ranking HTML is bundled into the extension.

## Phase 3 - Background Runtime API

Replace local harness HTTP calls with internal extension tool calls.

Message targets:

- `GENTERNET_VISUALIZE_RUNTIME`
  - input: current page payload and saved settings
  - output: `session_id`, `context_id`, `image_data_url`, `hotzones`, `items`,
    `links`, `theme`, `models`, `grounding`
- `GENTERNET_FOCUS_RUNTIME`
  - input: session/context id, crop or direct prompt, clicked link metadata
  - output: same focus result shape used by the overlay today

State targets:

- Store active session/context state in `chrome.storage.session`.
- Use IndexedDB only if markdown, image data URLs, or focus paths become too
  large for session storage.
- Keep source page text local to the browser unless the selected user provider
  receives it for generation.

## Phase 4 - Test Suite Update

Add tests before removing the Python harness as the default path.

Static checks:

```sh
node --check extension/background.js
node --check extension/content.js
node --check extension/options.js
find extension -name '*.py' -print -quit
```

Unit tests:

- settings normalization accepts both old flat image settings and new nested
  `llm` / `image` settings
- OpenAI-compatible adapter builds the correct request body for JSON Schema and
  JSON-object fallback modes
- response parser rejects non-JSON and missing required fields
- image adapters normalize successful outputs into `{ image_data_url, model,
  provider, seconds }`
- package guard rejects `txt2img/`, `runs/`, `data/`, `rank.html`, and `.py`
  files in extension bundles

Live smoke tests:

- A Node test runner may read the repo-local `.env` for local verification.
- The runner maps `.env` values into test settings only in process memory.
- Required planned env names:
  - `OPENAI_COMPAT_API_KEY`
  - `OPENAI_COMPAT_BASE_URL`
  - `OPENAI_COMPAT_MODEL`
  - `OPENAI_COMPAT_SUPPORTS_JSON_SCHEMA`
  - `OPENAI_COMPAT_SUPPORTS_VISION`
  - `XAI_API_KEY`
  - `FAL_KEY`
  - `REPLICATE_API_TOKEN`
- If a key is absent, the matching live provider smoke test should skip with a
  clear message rather than fail.

End-to-end checks:

- Load the unpacked extension.
- Save OpenAI-compatible LLM settings and one image provider key in Options.
- Generate an overview on `test-stand/`.
- Click or drag a generated region and confirm focus generation uses the same
  session/context chain.
- Confirm back/forward overlay history still restores images without another
  provider call.
- Confirm no local Python server is running during the extension-only pass.

## Env And Gitignore Policy

- Real keys live in repo-local `.env` or a developer-local `.env.*` file.
- `.env` and `.env.*` must stay ignored.
- `.env.example` must stay visible with empty placeholders.
- Test code may read `.env`; extension production code must not.
- Do not paste real keys into docs, tests, fixtures, screenshots, or packaged
  extension files.

## Cutover Criteria

The migration is done when:

- `python server.py` is no longer required for normal extension use
- `prompts.py` has an equivalent JS prompt module
- LLM settings include API key, base URL, model, JSON Schema support, and vision
  support fields
- image generation happens through extension background adapters
- live tests pass using `.env` values where available
- package checks prove evals and Python are excluded from the extension runtime
