# Tests Subsystem

Use this folder for Node-based regression tests that can run without loading
Chrome.

## Current Coverage

`runtime.test.js` checks:

- settings normalization for nested BYOK settings and legacy flat image fields
- OpenAI-compatible request bodies and JSON parsing
- image-provider request/response normalization
- prompt guards such as English txt2img defaults, 18 px text floor, and density
  guidance
- More CTA continuation behavior
- mocked overview/focus runtime flow
- package boundary exclusions for Python, `txt2img`, `runs`, generated data,
  and ranking HTML
- selected UI safety checks that are easy to assert from source
- `.env` ignore policy and `.env.example` visibility

## Rules

- Keep tests deterministic by default. Use mocked LLM and image providers unless
  a test is explicitly gated behind `GENTERNET_LIVE_SMOKE=1`.
- Live smoke tests may read `.env` locally, but tests must never print or commit
  secret values.
- Add tests before or alongside changes to settings shape, provider adapters,
  prompts, schemas, package boundaries, overlay safety rules, or session
  behavior.
- Package-boundary tests should fail if extension bundles include Python,
  generated artifacts, ranking pages, or private evaluation folders.

## Commands

Run all checks:

```sh
npm run check
```

Run only Node tests:

```sh
npm test
```
