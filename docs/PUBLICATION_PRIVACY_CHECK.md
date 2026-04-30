# Publication Privacy Check

Last checked: 2026-04-30.

This check covers the staged `genternet-chrome` repository folder, not the
private parent workspace.

## Result

No private workspace data, credentials, generated model-evaluation artifacts, or
Chrome Web Store release artifacts were found in the staged public repo.
Public privacy-policy and Chrome Web Store submission-note drafts are present in
`docs/`; they contain no real provider keys.

## What Was Checked

- File inventory is limited to source, tests, docs, fixtures, and extension
  icons.
- No `.env`, `.venv`, `node_modules`, `.git`, cache folders, generated runs,
  `txt2img`, Python files, archives, packed extension files, databases, or key
  files were present.
- No private absolute paths, local user names, Codex session paths,
  parent-workspace paths, or private-workspace folder names were found.
- No API-key-shaped strings, bearer tokens, private-key blocks, GitHub tokens,
  Google API keys, AWS access-key ids, Slack tokens, or email addresses were
  found.
- PNG icon string scans found no private paths, tokens, or secret markers.
- URL inventory contains only provider defaults, localhost fixtures, and test
  URLs.
- `npm run check` passed, including the package-boundary test that rejects
  Python, eval artifacts, ranking pages, generated data, and `txt2img` inside
  the extension bundle.
- `.DS_Store` files are ignored and should be removed before packaging.

## Runtime Privacy Boundary

This is bring-your-own-key software. During normal use, the extension extracts
the active page and sends source content plus generated prompts to the LLM and
image providers selected by the user in extension settings. The public runtime
does not send data to a Genternet-hosted service.

Do not describe the product as fully local-only in user-facing copy unless the
selected provider configuration is also local. The accurate default wording is:
local-first, BYOK, provider-configurable.

## Residual Publication Tasks

- Re-run this check after any copy from the private parent workspace.
- Keep Chrome Web Store listing assets, packed builds, store-console notes, and
  rollout metadata outside this public repo unless deliberately made public.
- Host the privacy policy at a URL and use that URL in the Chrome Web Store
  privacy policy field before submission.
