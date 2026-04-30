# Chrome Web Store Submission Notes

Last updated: 2026-04-30.

These notes are intended for the Chrome Web Store privacy, permissions, and
review fields. They are public repo material and must not contain real provider
keys, private account notes, or release-channel metadata.

## Single Purpose

Genternet creates an AI-generated infographic briefing for the current page and
lets the user drill into selected parts of that generated image for more focused
same-page detail.

## Permission Justifications

`activeTab`

Allows Genternet to access the current tab after the user invokes the extension
so it can extract the page the user wants to visualize.

`scripting`

Allows Genternet to inject its content script and overlay CSS into the active tab
when the listener is not already present.

`storage`

Stores user-configured provider settings, local provider API keys, theme
settings, debug preference, pending-tab handoff, and temporary visual browsing
session context.

`tabs`

Lets Genternet identify the active tab, return focus to the pending tab after
settings are saved, and open a source link from the overlay when the user
chooses to open it.

`host_permissions: <all_urls>`

Genternet's core feature is to visualize whichever web page the user chooses, so
the extension needs host access across pages rather than a fixed allow-list. This
access is used for user-requested page extraction, overlay operation, and safe
same-origin or local/private linked-page fallback fetching. The extension does
not continuously upload all browsing activity.

`content_scripts.matches: <all_urls>`

Installs the local content-script listener and overlay support on ordinary web
pages so the toolbar action can work on the current page. Runtime provider calls
still go through the background service worker.

`web_accessible_resources: icons/icon32.png`

Allows the in-page overlay to display the packaged Genternet icon.

## Remote Code Declaration

Select "No, I am not using remote code."

Genternet ships its JavaScript in the extension package. It does not load remote
scripts, use `eval`, use `new Function`, or execute provider responses as code.
It sends JSON and image-generation requests to user-configured providers and
treats responses as data, prompts, images, or error messages.

## Data Disclosure Draft

Disclose that Genternet handles:

- website content from the active page the user chooses to visualize;
- web browsing activity limited to the active tab URL/title/content needed for
  the user-requested briefing;
- authentication information in the form of user-provided LLM and image provider
  API keys stored locally;
- user activity inside the extension overlay, such as selected image regions,
  direct prompts, and More requests.

Disclose that data is transferred to third-party LLM and image providers chosen
by the user. Do not describe the extension as fully local-only unless the user
has configured local providers.

## Reviewer Test Instructions

The reviewer keys should be supplied only through the Chrome Web Store dashboard
test-instructions field, not in this repository.

1. Install the submitted extension package.
2. Click the Genternet toolbar icon. The options page opens if settings are not
   configured.
3. Enter the reviewer LLM settings supplied in the dashboard:
   - base URL: `https://generativelanguage.googleapis.com/v1beta/openai`
   - model: `gemini-3.1-flash-lite-preview`
   - API key: provided in the dashboard
4. Enter the reviewer image settings supplied in the dashboard:
   - provider: `xai`
   - base URL: `https://api.x.ai/v1`
   - model: `grok-imagine-image`
   - API key: provided in the dashboard
5. Save settings.
6. Open a normal public article or documentation page.
7. Click the Genternet toolbar icon.
8. Wait for the infographic overlay to render.
9. Click or drag a region of the generated image and verify a focused
   follow-up infographic renders.
10. Use Back and Forward in the overlay to verify previous generated images are
    restored without another provider call.

Expected external network behavior: calls to the configured LLM provider and
configured image provider only. The public runtime does not call a
Genternet-hosted service.

## Pre-Submit Checklist

- Run `npm run check`.
- Package from `extension/` with `manifest.json` at the zip root.
- Keep `AGENTS.md` files if desired; they are public source guidance and are
  not executable runtime code.
- Exclude `.DS_Store`, `.env`, local caches, generated runs, packed artifacts,
  private account notes, screenshots containing keys, and real provider keys.
- Confirm `docs/PRIVACY_POLICY.md` is available at the URL submitted in the
  Chrome Web Store privacy policy field.
