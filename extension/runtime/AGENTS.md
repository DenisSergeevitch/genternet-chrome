# Extension Runtime Subsystem

This folder contains the JavaScript runtime used by the background service
worker. Keep it browser-compatible and testable from Node where practical.

## Files

- `shared.js` defines defaults, settings normalization, settings completeness,
  and shared URL/address helpers.
- `core.js` owns payload normalization, session/context state, overview and
  focus orchestration, hotzones, More CTA behavior, and response shaping.
- `prompts.js` is the source of truth for overview and focus prompt behavior.
- `schemas.js` defines structured LLM response schemas.
- `llm-openai-compatible.js` builds Chat Completions requests and parses JSON
  responses.
- `image-providers.js` adapts `xai`, `replicate`, `fal`, and `openai-images`
  image generation responses into the runtime shape.

## Runtime Rules

- Do not depend on `server.py`, `prompts.py`, SDK-only code paths, or local
  Python for normal extension generation.
- Use `fetch` for OpenAI-compatible LLM calls so custom base URLs keep working.
- Use JSON Schema response format when enabled, and JSON-object fallback when a
  provider does not support schema mode.
- Attach crop images to focus calls only when the selected LLM settings support
  vision.
- Keep the selected provider explicit. Do not fallback to a different image
  provider after errors.
- Preserve provider response bodies and useful error detail so rate-limit,
  billing, quota, and authentication failures are distinguishable.
- The direct xAI path should request `response_format: "b64_json"` and render
  the returned base64 data URL directly.
- Keep grounding reported as disabled until a real verification pass exists.

## Prompt Contract

- Generated images are the primary TLDR reading surface, not decoration.
- Support many page shapes: articles, feeds, docs, product pages, search pages,
  directories, forum threads, and local/private pages.
- Do not assume every page is a feed.
- Txt2img prompts are English by default; source titles and proper nouns may
  remain unchanged.
- Every generated image should include a small bottom-right More CTA whose
  behavior stays aligned with the `more_cta` hotzone in `core.js`.
- Keep the 18 px minimum generated-text rule in overview, focus, fallback, and
  theme-prompt paths.
- Preserve density by asking for fewer richer panels with source-grounded
  context lines, quantities, actors, dates, mechanisms, consequences, and risks
  where the source supports them.

## Checks

Run the repo check after runtime edits:

```sh
npm run check
```

Add or update `tests/runtime.test.js` coverage when changing settings
normalization, schema behavior, prompt guards, provider adapters, package
boundaries, or session/context behavior.
