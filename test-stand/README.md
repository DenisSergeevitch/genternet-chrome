# Genternet Local Test Stand

This is a static, local-only site for testing the Genternet Chrome extension's
rendered-DOM Markdown extraction path.

Serve it from this directory:

```sh
cd test-stand
python3 -m http.server 8777 --bind 127.0.0.1
```

Open:

```text
http://127.0.0.1:8777/
```

Why this exercises local rendering:

- The harness treats `127.0.0.1`, `localhost`, private IPs, `.local`, and
  non-http URLs as private/local.
- Local/private pages use the extension's rendered Markdown, extracted text, and
  links instead of a public-page conversion service.

What to test:

- Start on the home page, then navigate into topic pages and deeper detail URLs.
- Generate a first infographic on each page.
- Click and drag inside generated infographic regions to test focus depth.
- Compare the generated result with `ground-truth.json`.
- Watch for invented claims listed under each page's "Not stated here" section.

Recommended route:

1. `/`
2. `/topics/energy/grid-storage/`
3. `/topics/energy/grid-storage/dispatch-window/`
4. `/topics/agriculture/vertical-farm/`
5. `/topics/agriculture/vertical-farm/nutrient-loop/`
6. `/topics/culture/library-preservation/`
7. `/topics/culture/library-preservation/oral-history/`
8. `/topics/security/identity-wallet/`
9. `/topics/security/identity-wallet/recovery/`
