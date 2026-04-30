# Docs Subsystem

Docs in this folder are public-facing architecture and release-boundary notes.

## Rules

- Keep docs repo-relative. Avoid private absolute paths unless documenting a
  local-only development command that cannot be expressed otherwise.
- Do not paste real keys, account identifiers, store-console material, private
  launch notes, generated-image artifacts, or benchmark results that are not
  meant for the public repo.
- Keep the Chrome Web Store publishing track distinct from the public source
  repo. Store listing assets, screenshots, packed bundles, and rollout metadata
  belong outside this repo unless intentionally made public.
- Privacy policy and reviewer-facing submission notes may live here when they
  are intentionally public and contain no keys, private account notes, or
  unreleased rollout metadata.
- When code architecture changes, update both the public README and the closest
  subsystem `AGENTS.md`.
- If licensing is still undecided, say so plainly. Do not imply an open source
  license until a `LICENSE` file exists.
- Keep `PUBLICATION_PRIVACY_CHECK.md` current before publishing or republishing
  the public repo.

## Current Docs

- `OPEN_SOURCE_RUNTIME_PLAN.md` records the JS-only extension runtime boundary.
- `CHROME_STORE_TRACK.md` records what stays out of this public repo for Web
  Store publishing.
- `PRIVACY_POLICY.md` records the public privacy policy text for the extension.
- `CHROME_STORE_SUBMISSION.md` records public draft text for Web Store privacy,
  permission, remote-code, and reviewer-instruction fields.
- `PUBLICATION_PRIVACY_CHECK.md` records the source/privacy checks for the
  current `genternet-chrome` staging tree.
