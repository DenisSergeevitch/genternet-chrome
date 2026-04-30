# Chrome Web Store Track

The public repository contains source code for the Genternet Chrome extension.
Chrome Web Store publishing is a separate operational track.

## Keep Out Of The Public Repo By Default

- Store listing drafts, promotional copy experiments, screenshots, and preview
  videos.
- Packed `.zip` or `.crx` release artifacts.
- Developer account details, reviewer correspondence, rollout channels, staged
  release notes, and store-console checklists.
- Private QA results tied to provider keys, billing, or user accounts.
- Any key, token, or secret used for live provider testing.

## Public Store-Support Docs

The privacy policy and reviewer-facing submission notes may live in this public
repo because they describe the source runtime and contain no private keys or
account details:

- `PRIVACY_POLICY.md`
- `CHROME_STORE_SUBMISSION.md`

## Source Of Truth Shared With Store Builds

The Store build should be produced from `extension/` after review. Before
packaging:

1. Run `npm run check`.
2. Review `extension/manifest.json` permissions and host permissions.
3. Confirm no `.env`, test fixtures, docs, local caches, or generated artifacts
   are included in the packaged extension.
4. Confirm no `.DS_Store` or other OS metadata files are included.
5. Load the same `extension/` folder unpacked in Chrome and run the visual flow
   against `test-stand/`.

The Store track may keep its own release checklist and submission artifacts
outside this repo. If any of that material becomes public documentation, move it
here deliberately and remove private account details first.
