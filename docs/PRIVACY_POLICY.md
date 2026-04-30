# Genternet Visual Browser Privacy Policy

Last updated: 2026-04-30.

This policy covers the Genternet Visual Browser Chrome extension.

## Single Purpose

Genternet turns the current web page into an AI-generated infographic briefing
and lets the user drill into selected parts of that generated image.

## Data The Extension Handles

Genternet handles the minimum data needed for that purpose:

- Active page content when the user starts generation: page URL, page title,
  visible rendered text, headings, links, and safe theme/readability signals.
- Selected-region data when the user clicks or drags on a generated image:
  crop coordinates, a cropped image region, the selected label, and the current
  page-session context.
- Generated content: prompts, generated image data, provider/model metadata,
  and provider error messages needed to show status or continue a drill-down.
- User settings: LLM provider base URL, LLM model name, image provider, image
  provider base URL, image model name, theme settings, debug-panel preference,
  and user-provided provider API keys.

The extension does not collect continuous browsing history. Page extraction and
provider requests happen for the page the user asks Genternet to visualize.

## Storage

Provider settings and user-provided API keys are stored in browser-managed local
extension storage with `chrome.storage.local`.

Temporary page-session state, such as pending tab handoff and generated
infographic context, may be stored in `chrome.storage.session` so the extension
can continue the current visual browsing flow.

Genternet does not store user provider API keys in `chrome.storage.sync`, source
files, screenshots, fixtures, or committed environment files.

## Sharing And Processing

When the user starts generation, Genternet sends extracted page content and
generated prompts to the LLM and image providers configured by that user. The
default configuration fields point to Google's OpenAI-compatible Gemini endpoint
for LLM work and xAI Images for image generation, but users can edit provider
base URLs and model names.

The public runtime does not send page content, prompts, generated images, or API
keys to a Genternet-hosted service.

Provider API requests are made by the extension background service worker. The
content script does not call LLM or image providers directly from the page
origin.

## What Genternet Does Not Do

Genternet does not:

- sell user data;
- use user data for advertising;
- transfer user data to data brokers or ad platforms;
- collect browsing activity except when needed for the user-requested visual
  briefing feature;
- sync provider API keys across browsers;
- execute remotely hosted JavaScript code.

## User Controls

Users can clear saved provider settings from the extension options page. Users
can also revoke provider API keys through the relevant provider account. Removing
the extension removes extension-managed local storage according to Chrome's
extension storage behavior.

Users should not run generation on sensitive pages unless they are comfortable
sending that page's extracted content to the LLM and image providers they have
configured.

## Limited Use Statement

Genternet's use of information received from Chrome APIs is limited to providing
the extension's single purpose and complies with the Chrome Web Store User Data
Policy, including the Limited Use requirements.

## Contact

Use the GitHub repository issue tracker or the support contact linked from the
Chrome Web Store listing.
