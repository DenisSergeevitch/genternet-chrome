# Genternet Test Stand

## Static Local Site Fixture

Use this folder as the local multi-page website for extension QA. It is designed
to run on `127.0.0.1` so the extension runtime treats the pages as private/local
and uses rendered-DOM Markdown extraction.

Run from this directory:

```sh
python3 -m http.server 8777 --bind 127.0.0.1
```

Open `http://127.0.0.1:8777/`, navigate through the topic and deep-detail pages,
and compare generated claims with `ground-truth.json`. Preserve the visible
"Grounding anchors" and "Not stated here" sections when editing pages; they are
the hallucination checks.

This is only the content fixture sanity check. It is not enough to validate the
project. The real acceptance test is the image-render navigation flow below.

## Image Render Navigation Retest

When debugging the Genternet visual browser, do not stop after checking that the
HTML pages render or that links navigate. The project behavior to test is:

- `extension/content.js` extracts the current page and asks `background.js` for
  a runtime visualization.
- The background runtime returns a real generated infographic `image_data_url`.
- The overlay shows that image in `.gn-image`.
- Clicking or dragging the rendered image asks the background runtime for focus
  generation.
- A second image is generated and added to overlay history.
- Back and forward restore the exact previous image data URLs without new API
  calls.

Use real Chrome with the unpacked extension for this flow. Old local harness
runners that mocked the removed Python server are no longer the primary
acceptance test for runtime behavior.

Current known-good provider baseline:

- LLM provider: OpenAI-compatible Gemini endpoint.
- LLM model: `gemini-3.1-flash-lite-preview`.
- Image provider: direct xAI Images API.
- Image model: `grok-imagine-image`.
- xAI image responses should be handled as base64 data URLs from
  `response_format: "b64_json"`, not as a required second URL download.

Required local services:

```sh
# Static fixture only, useful for plain page checks.
cd test-stand
python3 -m http.server 8777 --bind 127.0.0.1
```

Before spending image-generation time:

```sh
npm run check
```

Then load the unpacked extension from:

```text
extension/
```

Open this fixture URL in Chrome:

```text
http://127.0.0.1:8777/topics/security/identity-wallet/recovery/
```

Expected evidence for a passing overview render:

- `.gn-status` becomes `Visual mode ready. Click or drag an infographic region.`
- `.gn-image` exists and its `src` starts with `data:image/`.
- `image_data_url` length is large enough to be a real image, usually hundreds
  of thousands of characters.
- The details panel lists `Image provider: xai` and `Image model:
  grok-imagine-image`.
- The debug panel, when enabled, lists the configured OpenAI-compatible LLM and
  image provider/model.

Expected evidence for focus/history navigation:

- Click the rendered `.gn-image`.
- `.gn-status` becomes `Focused infographic ready.`
- `.gn-crop img` exists.
- The focused image `src` differs from the overview image `src`.
- The back button becomes enabled.
- Clicking back restores the exact overview image `src`.
- The forward button becomes enabled.
- Clicking forward restores the exact focused image `src`.
- Browser console errors remain zero.

Expected evidence for link-correlated drill-downs:

- Start from a parent page with a real child link, for example
  `?target=%2Ftest-stand%2Ftopics%2Fsecurity%2Fidentity-wallet%2F`.
- The overview response has hotzones with `item_id` and, when a zone maps to a
  child page, `link_id`, `link_href`, and `link_text`.
- Clicking the linked image region sends `item_id`, `link_id`, and `link_url`
  through the background focus runtime.
- The background runtime fetches same-origin or local linked pages directly from
  their real URL and returns `linked_page.source: server_fetch_html`.
- The overlay details show the source URL and `Linked page consumed: ... chars`.
- The toolbar address chip changes to the real linked page URL and clicking it
  opens the source in a new tab. Do not render a separate empty `Open source`
  button when no source URL is available.

Do not mark the image-render navigation test complete if only static page
navigation passed. The pass condition requires generated overview image,
generated focused image, and exact back/forward image restoration.

Use real Chrome with the unpacked extension for packaging, settings, toolbar
injection, image rendering, click/drag focus, and overlay history.

## Crop Mapping Retest

Use real browser automation or manual Chrome testing when debugging overlay
pointer and crop behavior.

The crop bug was reproduced with a temporary local page that rendered a 16:9
test bitmap inside a 4:3 `<img>` element using `object-fit: contain`. That
creates vertical letterboxing. The old coordinate math used
`image.getBoundingClientRect()` directly, so clicks were mapped through the
whole element rectangle instead of the actual rendered bitmap rectangle.

Expected diagnostic signal:

```text
old element coords: {"x":0.249,"y":0.310}
new bitmap coords: {"x":0.249,"y":0.247,"inside":true}
```

The corrected logic computes the rendered bitmap rectangle first:

```js
function renderedImageRect() {
  const box = image.getBoundingClientRect();
  const imageRatio = image.naturalWidth / image.naturalHeight;
  const boxRatio = box.width / box.height;
  if (imageRatio > boxRatio) {
    const width = box.width;
    const height = width / imageRatio;
    return {
      left: box.left,
      top: box.top + (box.height - height) / 2,
      width,
      height,
      right: box.left + width,
      bottom: box.top + (box.height - height) / 2 + height,
    };
  }
  const height = box.height;
  const width = height * imageRatio;
  return {
    left: box.left + (box.width - width) / 2,
    top: box.top,
    width,
    height,
    right: box.left + (box.width - width) / 2 + width,
    bottom: box.top + height,
  };
}
```

Then pointer coordinates and selection overlay positions must use that rendered
bitmap rectangle, not the full `<img>` element rectangle.

Retest checklist:

- Click in top-left and bottom-left quadrants; old and new y-coordinates should
  differ on a letterboxed image.
- Drag over the colored bitmap; the selection rectangle should align with the
  visible bitmap bounds.
- Click in the letterbox area outside the rendered bitmap; the handler should
  ignore it instead of clamping into a random crop.
- Run `node --check extension/content.js` after edits.
