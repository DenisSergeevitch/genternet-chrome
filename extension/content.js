(() => {
  const CONTENT_VERSION = "boringcore-theme-20260429";
  if (window.__genternetVisualBrowserLoaded === CONTENT_VERSION) {
    return;
  }
  window.__genternetVisualBrowserLoaded = CONTENT_VERSION;

  const MAX_VISIBLE_TEXT = 50000;
  const MAX_RENDERED_MARKDOWN = 60000;
  const DEFAULT_MODELS = {
    xai: "grok-imagine-image",
    replicate: "xai/grok-imagine-image:3032db31147241f86351f0d7ab1ffd5150dcb482bcb873580f15d8cb8970a812",
    fal: "fal-ai/qwen-image-2/text-to-image",
    "openai-images": "gpt-image-1"
  };
  const PROVIDERS = new Set(Object.keys(DEFAULT_MODELS));
  const THEME_MODES = new Set([
    "default",
    "boringcore",
    "gothic",
    "vapoor_wave",
    "terminal_cli",
    "child_illustrations",
    "windows_95",
    "internet_memes",
    "custom"
  ]);
  const THEME_LABELS = {
    default: "Default",
    boringcore: "Boringcore",
    gothic: "Gothic",
    vapoor_wave: "Vapoor Wave",
    terminal_cli: "Terminal / CLI",
    child_illustrations: "Child Illustrations",
    windows_95: "Windows 95",
    internet_memes: "Internet Memes",
    custom: "Custom"
  };
  const FONT_SIZE_RULE = "Text smaller than 18 px is forbidden. All labels, captions, ribbons, legends, callouts, and tiny annotations must stay at 18 px or larger.";
  const TEXT_DENSITY_RULE = "Increase information density without shrinking type: each major card should include a headline plus one or two source-grounded context lines or compact bullets. Prefer fewer, richer panels over sparse labels. Preserve useful actors, dates, quantities, mechanisms, evidence, and consequences while keeping all visible text at 18 px or larger.";
  const THEME_PROMPTS = {
    default: `Use this visual theme for every generated infographic prompt.

Canvas and layout:
- Strict 4:3 TLDR infographic.
- Clean editorial magazine layout with a top header, one large MAIN IDEA hero card, up to three TLDR supporting cards, an optional secondary strip only when supported, and a bottom source ribbon.
- Use clear hierarchy and compact source-grounded card text: the hero card should carry a 1-2 sentence context block, and supporting cards should include at least one concrete evidence, mechanism, actor, quantity, date, or consequence line when supported.

Visual style:
- Off-white or page-appropriate readable background.
- Dark navy or high-contrast text.
- Coral / mint / lavender accents by default.
- Thick rounded line icons, flat vector diagrams, subtle paper grain, subtle card shadows, and hand-drawn arrows where useful.
- Infographic-poster aesthetic with Information is Beautiful / Stripe Press restraint.
- Preserve useful information density: avoid empty labels and decorative-only cards; use readable multiline copy instead of shrinking type below 18 px.
- Text smaller than 18 px is forbidden. All labels, captions, ribbons, legends, callouts, and tiny annotations must stay at 18 px or larger.

Illustration rules:
- No browser UI, no screenshots, no decorative poster-only art.
- Use concrete icons, timelines, arrows, mini scenes, before/after visuals, actors, objects, and diagrams that carry meaning.
- Adapt browser/page theme guidance as palette direction only. Readability wins over exact color matching.`,
    boringcore: `Use this visual theme for every generated infographic prompt.

Canvas and layout:
- Strict 4:3 TLDR infographic.
- Corporate-grade, state-of-the-art editorial infographic suitable for an executive briefing, premium research report, investor memo, or top-tier data-journalism spread.
- Use a precise modular grid with a compact title rail, one dominant executive MAIN IDEA panel, high-signal evidence/metric modules, a causal or timeline strip when useful, and a quiet source ribbon.
- Build dense but elegant information hierarchy: the hero panel should carry a sharp 1-2 sentence executive context block, and each supporting module should include concrete evidence, mechanism, actor, quantity, date, implication, or risk when supported.
- Favor structured data storytelling over poster decoration: compare, sequence, rank, map, or explain relationships in a way a serious decision-maker can scan quickly.

Visual style:
- Premium corporate palette: warm white, graphite, deep ink, cool gray, and one or two precise accents such as electric blue, teal, coral, or restrained gold, adapted to the page only when it improves clarity.
- Use refined typography, tight alignment, hairline rules, elegant data labels, small multiples, sober metric cards, crisp vector diagrams, subtle depth, and polished chart furniture.
- Visual tone should feel like SOTA strategy-design and high-end editorial infographics: expensive, calm, intelligent, and highly legible.
- Preserve useful information density: avoid empty labels, decorative-only cards, stock slide templates, clip-art, and filler visuals; use readable multiline copy instead of shrinking type below 18 px.
- Use crisp geometry and professional spacing; avoid childish, hand-drawn, meme, retro, web-dashboard, or generic startup-gradient styling.
- Text smaller than 18 px is forbidden. All labels, captions, ribbons, legends, callouts, and tiny annotations must stay at 18 px or larger.

Illustration rules:
- No browser UI, no screenshots, no decorative poster-only art.
- Use precise charts, relationship maps, timelines, process diagrams, risk matrices, before/after comparisons, stakeholder maps, evidence stacks, and annotated object diagrams that carry meaning.
- Preserve serious source facts, names, dates, quantities, relationships, uncertainty, and consequences exactly.
- Adapt browser/page theme guidance as palette direction only. Readability and corporate-grade polish win over exact color matching.`,
    gothic: `Use this visual theme for every generated infographic prompt.

Canvas and layout:
- Strict 4:3 TLDR infographic.
- Gothic editorial layout inspired by illuminated manuscripts, cathedral placards, and archive wall charts.
- Use a clear header, a dominant MAIN IDEA panel, supporting TLDR panels, and a source ribbon.
- Keep the content serious, factual, and readable. Do not turn the page into horror art.

Visual style:
- Deep charcoal, oxblood, bone, tarnished gold, muted violet, and candlelit cream palette.
- Pointed arch frames, thin ornamental dividers, subtle parchment texture, and engraved linework.
- Use dramatic but restrained contrast, with modern infographic spacing inside the gothic frame.
- Typography should feel like blackletter-inspired headings plus readable body text, not illegible medieval text.
- Text smaller than 18 px is forbidden. All labels, captions, ribbons, legends, callouts, and tiny annotations must stay at 18 px or larger.

Illustration rules:
- Use symbolic architecture, stained glass, candlelight, seals, maps, scroll edges, ravens only as tiny decorative motifs if relevant, and carved icons.
- Preserve serious source facts, numbers, names, dates, and causal structure.
- Avoid gore, monsters, occult clutter, and parody. The style is gothic, not Halloween.`,
    vapoor_wave: `Use this visual theme for every generated infographic prompt.

Canvas and layout:
- Strict 4:3 TLDR infographic.
- High-aesthetic Tumblr-era vaporwave layout: a deep perspective grid horizon, floating marble-statue MAIN IDEA altar, chrome TLDR cards, VHS sidebar strips, and a source ribbon that feels like a museum label from a dream mall.
- Keep text compact, source-grounded, and readable. The retro style should feel luxurious, surreal, and hyper-stylized without overwhelming the factual hierarchy.

Visual style:
- Neon magenta, cyan, violet, electric blue, black, vapor sunset peach, pearl white, and marble gray accents.
- Tumblr vaporwave / Macintosh Plus / mallsoft aesthetic: marble busts and classical statues, Greek columns, chrome gradients, checkerboard floors, VHS scanlines, low-poly palms, wireframe grids, glossy orbs, and soft neon bloom.
- Use Japanese kana/kanji/katakana characters as decorative typographic motifs, side labels, stamps, and atmosphere. Keep factual infographic copy in English by default; Japanese characters can be ornamental or short mood labels.
- Use elegant negative space, surreal symmetry, high-polish poster composition, and museum-like marble/chrome contrast.
- Keep card backgrounds calm enough for high text contrast.
- Text smaller than 18 px is forbidden. All labels, captions, ribbons, legends, callouts, and tiny annotations must stay at 18 px or larger.

Illustration rules:
- Use marble statues, fragmented busts, Greek columns, vaporwave plazas, wireframe objects, cassette-era UI motifs, neon arrows, simple 3D primitives, old web UI fragments, and chrome icon cards.
- Preserve serious source facts exactly even when the visual style is playful.
- Avoid illegible glitch lettering, low-effort random character soup, and decorative clutter. Japanese characters should look intentional and aesthetic, not like broken text.`,
    terminal_cli: `Use this visual theme for every generated infographic prompt.

Canvas and layout:
- Strict 4:3 TLDR infographic.
- Terminal / CLI dashboard layout with a command header, MAIN IDEA output pane, supporting TLDR panes, optional logs strip, and source/status footer.
- Make it feel like a readable system console for understanding the page, not a raw wall of logs.

Visual style:
- Charcoal or black background with green, amber, cyan, and off-white terminal accents.
- Monospace typography, prompt markers, box-drawing borders, command labels, status badges, and compact tables.
- Use clean pane separation, cursor/caret details, subtle phosphor glow, and minimal noise.
- Keep text large enough to read inside generated image panels.
- Text smaller than 18 px is forbidden. All labels, captions, ribbons, legends, callouts, and tiny annotations must stay at 18 px or larger.

Illustration rules:
- Use ASCII-inspired icons, simple terminal diagrams, dependency trees, timelines as logs, warning/status chips, and command-output cards.
- Preserve exact source facts, names, dates, quantities, and links when useful.
- Avoid dense code dumps, fake commands that imply actions, and hacker-movie visual clutter.`,
    child_illustrations: `Use this visual theme for every generated infographic prompt.

Canvas and layout:
- Strict 4:3 TLDR infographic.
- Balloonish, child-illustration style with a clear title, MAIN IDEA panel, supporting TLDR cards, optional story-strip row, and source ribbon.
- The subject matter can be serious; the visual tone should make it approachable without simplifying away facts.

Visual style:
- Soft crayon, gouache, and picture-book textures with rounded shapes and friendly color blocks.
- Warm sky blue, leaf green, coral, sunny yellow, lavender, and cream palette with strong readable text contrast.
- Puffy card edges, hand-drawn arrows, sticker labels, soft shadows, and simple expressive objects.
- Use large, uncluttered shapes with compact context captions, not one-word labels.
- Text smaller than 18 px is forbidden. All labels, captions, ribbons, legends, callouts, and tiny annotations must stay at 18 px or larger.

Illustration rules:
- Use friendly objects, balloon-like diagrams, gentle characters, toy-like maps, simple cause/effect arrows, and storybook timelines.
- Preserve serious content, numbers, names, risks, and consequences accurately.
- Avoid baby talk, jokes that undercut the content, and childish wording. The visuals are kid-friendly; the facts remain adult-grade.`,
    windows_95: `Use this visual theme for every generated infographic prompt.

Canvas and layout:
- Strict 4:3 TLDR infographic.
- Build the image as a page-specific Windows 95 application GUI, inspired by PlantStudio-style specialist software: a real program interface tailored to the source content, not generic floating windows and buttons.
- Use a deep blue title bar naming a plausible content-specific app, a gray menu row, compact toolbar with tiny bitmap icon buttons, pane splitters, recessed work area, scrollbars, status bar, and bottom tab strip.
- Make the main area a large illustrated canvas or preview pane that translates the source content into domain art and schematics: diagrams, timelines, maps, dossiers, charts, product views, risk panels, or other page-appropriate visuals.
- Use a left tree/list pane for topics, entities, sections, or sources; use a right or lower graph/parameters pane for trends, metadata, confidence, quantities, timelines, or relationships.
- Add bottom tabs with page-relevant labels such as Overview, Evidence, Timeline, Risks, Details, or More, and include compact controls like spinboxes, checkboxes, radio buttons, sliders, progress/status fields, and selected-row highlights.
- It should feel like a usable 1995-era desktop program created for this exact page content, not a screenshot of a website, a modern dashboard, or random nostalgia props.

Visual style:
- Light gray UI chrome, raised and recessed bevels, deep blue active title bars, black text, white input fields, 1 px pixel dividers, square corners, striped resize grips, and classic scrollbars.
- Use MS Sans Serif-inspired typography, chunky command buttons, toolbar icon glyphs, menu-bar separators, tab controls, list boxes, tree expanders, group boxes, and small pixel-art status icons.
- Render the illustrated canvas in the same 1990s software-art spirit as PlantStudio: crisp practical drawings, diagrams, pixel-clean linework, and technical labels inside the app chrome.
- Keep backgrounds calm and contrast high so generated text stays readable.
- Use crisp, boxy geometry only; avoid rounded modern cards, glassmorphism, gradients, mobile UI, or web-app styling.
- Text smaller than 18 px is forbidden. All labels, captions, ribbons, legends, callouts, and tiny annotations must stay at 18 px or larger.

Illustration rules:
- Transform the source into a custom old-software interface: article reader, policy browser, data explorer, risk console, research catalog, incident viewer, product lab, map studio, timeline editor, or another app type that fits the page.
- Prefer domain-specific art inside the main preview pane over decorative window stacks. The GUI structure should explain the content through panes, controls, selected items, graph areas, legends, and tabs.
- Preserve serious source facts, names, dates, quantities, and relationships exactly.
- Avoid copying Microsoft logos, fake OS controls that imply real actions, blue-screen jokes unless source-relevant, empty windows, generic buttons without content, and cluttered nostalgia props.`,
    internet_memes: `Use this visual theme for every generated infographic prompt.

Canvas and layout:
- Strict 4:3 TLDR infographic.
- Unhinged internet-meme chaos board with a massive MAIN IDEA reaction panel, stacked TLDR meme cards, rage-caption strips, sticker-bomb callouts, reply-thread bubbles, cursed arrows, and a tiny persistent More CTA.
- Make it feel loud, absurd, and extremely online while the facts stay serious and accurate.
- Use compact factual captions with source context, but frame them like meme labels, viral reply cards, warning stamps, and over-the-top reaction captions.
- The composition can look intentionally ridiculous; the information hierarchy must still be readable.

Visual style:
- Chaotic neon social-feed colors, thick sticker outlines, huge top/bottom meme caption bars, impact-text energy, reaction bubbles, red-circle emphasis, warning stamps, fake screenshot-card stacks, and deliberately overdramatic arrows.
- Use meme-template language visually: "me realizing..." energy, "bro really said..." style label blocks, ratio/reply/notification badges, reaction stamps, zoomed-in crop frames, and chaotic collage layering.
- Use large readable type, strong contrast, and controlled spacing inside the chaos so the content is still legible.
- Palette should feel loud and deranged, not tasteful: acid green, hot pink, electric blue, warning red, black, white, and highlighter yellow.
- Text smaller than 18 px is forbidden. All labels, captions, ribbons, legends, callouts, and tiny annotations must stay at 18 px or larger.

Illustration rules:
- Use generic reaction faces, exaggerated emoji-like expressions, speech bubbles, stickers, share arrows, notification badges, cursed charts, fake comment boxes, remix/copy/fork metaphors, and absurd visual emphasis marks.
- Preserve serious source facts, numbers, names, risks, and consequences accurately.
- Avoid copyrighted character likenesses, slurs, harassment framing, fake quotes, and jokes that distort the source meaning.
- Do not make it polite, muted, corporate, minimalist, or tasteful. The style should be chaotic meme energy with factual content inside it.`
  };

  function ensureFontSizeRule(prompt) {
    const text = String(prompt || "").trim();
    if (!text) {
      return "";
    }
    return /\b18\s*px\b/i.test(text) && /forbid/i.test(text)
      ? text
      : `${text}\n\n${FONT_SIZE_RULE}`;
  }

  function ensureTextDensityRule(prompt) {
    const text = String(prompt || "").trim();
    if (!text) {
      return "";
    }
    return /information density/i.test(text) || /fewer, richer panels/i.test(text)
      ? text
      : `${text}\n\n${TEXT_DENSITY_RULE}`;
  }

  function isLegacyInternetMemesPrompt(prompt) {
    const text = String(prompt || "");
    return (
      text.includes("Internet-meme native layout with a strong MAIN IDEA panel") &&
      text.includes("Keep the information structure disciplined")
    );
  }

  function isLegacyDefaultPrompt(prompt) {
    const text = String(prompt || "");
    return (
      text.includes("Clean editorial magazine layout with a top header") &&
      text.includes("Information is Beautiful / Stripe Press restraint")
    );
  }

  function isCorporateDefaultPrompt(prompt) {
    const text = String(prompt || "");
    return (
      text.includes("Corporate-grade, state-of-the-art editorial infographic") &&
      text.includes("Visual tone should feel like SOTA strategy-design")
    );
  }

  function isLegacyVapoorWavePrompt(prompt) {
    const text = String(prompt || "");
    return (
      text.includes("Vaporwave-inspired visual summary with a disciplined grid") &&
      text.includes("Avoid fake nostalgia text, illegible glitch lettering, random kanji")
    );
  }

  function isLegacyWindows95Prompt(prompt) {
    const text = String(prompt || "");
    return (
      text.includes("Windows 95 desktop-inspired layout with a title bar header") &&
      text.includes("Use folders, dialog boxes, warning triangles")
    );
  }

  function upgradeBundledThemePrompt(themeMode, prompt) {
    const text = String(prompt || "").trim();
    if (themeMode === "default" && (isLegacyDefaultPrompt(text) || isCorporateDefaultPrompt(text))) {
      return THEME_PROMPTS.default;
    }
    if (themeMode === "vapoor_wave" && isLegacyVapoorWavePrompt(text)) {
      return THEME_PROMPTS.vapoor_wave;
    }
    if (themeMode === "internet_memes" && isLegacyInternetMemesPrompt(text)) {
      return THEME_PROMPTS.internet_memes;
    }
    if (themeMode === "windows_95" && isLegacyWindows95Prompt(text)) {
      return THEME_PROMPTS.windows_95;
    }
    return text;
  }

  function normalizeTheme(value) {
    const theme = value && typeof value === "object" ? value : {};
    const rawPrompts = theme.prompts && typeof theme.prompts === "object" ? theme.prompts : {};
    const prompts = {};
    THEME_MODES.forEach((mode) => {
      prompts[mode] = ensureTextDensityRule(ensureFontSizeRule(upgradeBundledThemePrompt(mode, rawPrompts[mode])));
    });
    prompts.default = prompts.default || ensureTextDensityRule(ensureFontSizeRule(theme.defaultPrompt || theme.default_prompt));
    prompts.custom = prompts.custom || ensureTextDensityRule(ensureFontSizeRule(theme.customPrompt || theme.custom_prompt));
    return {
      mode: THEME_MODES.has(theme.mode) ? theme.mode : "default",
      prompts,
      defaultPrompt: prompts.default,
      customPrompt: prompts.custom
    };
  }

  function selectedThemePrompt(theme) {
    const normalized = normalizeTheme(theme);
    return ensureTextDensityRule(ensureFontSizeRule(normalized.prompts[normalized.mode] || THEME_PROMPTS[normalized.mode] || normalized.defaultPrompt || THEME_PROMPTS.default));
  }

  function hashString(value) {
    let hash = 2166136261;
    const text = String(value || "");
    for (let i = 0; i < text.length; i += 1) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(36);
  }

  function normalizeImageSettings(value) {
    const nested = value?.image && typeof value.image === "object" ? value.image : {};
    const provider = PROVIDERS.has(nested.provider)
      ? nested.provider
      : PROVIDERS.has(value?.provider)
        ? value.provider
        : "xai";
    const model = String(nested.model || value?.model || value?.modelName || "").trim() || DEFAULT_MODELS[provider];
    return {
      provider,
      model,
      theme: normalizeTheme(value?.theme),
      debugPanel: value?.debugPanel === true
    };
  }

  function imageSettingsPayload() {
    const settings = normalizeImageSettings(state.imageSettings);
    const payload = {
      txt2img_provider: settings.provider,
      txt2img_model: settings.model
    };
    const themePrompt = selectedThemePrompt(settings.theme);
    if (themePrompt) {
      payload.theme_prompt = themePrompt;
      payload.theme_mode = settings.theme.mode;
    }
    return payload;
  }

  let state = {
    root: null,
    imageEl: null,
    selectionEl: null,
    panelEl: null,
    cropEl: null,
    detailsEl: null,
    statusEl: null,
    promptInputEl: null,
    addressDomainEl: null,
    sessionId: null,
    contextId: null,
    imageDataUrl: null,
    activeSourceLink: null,
    hotzones: [],
    isGenerating: false,
    generationKind: null,
    generationToken: 0,
    drag: null,
    history: [],
    historyIndex: -1,
    imageSettings: normalizeImageSettings()
  };

  function extensionAssetUrl(path) {
    try {
      if (typeof chrome !== "undefined" && chrome.runtime?.getURL) {
        const url = chrome.runtime.getURL(path);
        return url.includes("://invalid/") ? "" : url;
      }
    } catch {
      // The local visual-flow runner stubs chrome.runtime without getURL.
    }
    return `/extension/${path}`;
  }

  function addressDomainLabel(value) {
    const formatter = globalThis.GenternetShared?.formatAddressDomainLabel;
    if (typeof formatter === "function") {
      return formatter(value);
    }
    try {
      const parsed = new URL(value);
      return parsed.hostname || "current page";
    } catch {
      return "current page";
    }
  }

  function currentDomainLabel() {
    return addressDomainLabel(window.location.href);
  }

  function sourceAddressLabel(value) {
    const raw = String(value || "").trim();
    if (!raw) {
      return "source page";
    }
    try {
      const parsed = new URL(raw);
      let path = parsed.pathname || "";
      try {
        path = decodeURI(path);
      } catch {
        // Keep the original URL encoding when it is not safely decodable.
      }
      path = path.replace(/\/+$/, "");
      return `${parsed.hostname}${path}${parsed.search}${parsed.hash}` || raw;
    } catch {
      return raw;
    }
  }

  function redactSensitive(text) {
    return String(text || "")
      .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[email]")
      .replace(/\b(?:\d[ -]*?){13,19}\b/g, "[card-number]")
      .replace(/\b[A-Za-z0-9_-]{24,}\b/g, "[long-token]");
  }

  function redact(text) {
    return redactSensitive(text)
      .replace(/\s+/g, " ")
      .trim();
  }

  function isVisible(el) {
    if (!el || el.closest?.("#genternet-overlay-root")) {
      return false;
    }
    const rect = el.getBoundingClientRect();
    const style = window.getComputedStyle(el);
    return rect.width > 0 && rect.height > 0 && style.visibility !== "hidden" && style.display !== "none";
  }

  function collectVisibleText() {
    const selectors = [
      "main",
      "article",
      "section",
      "h1",
      "h2",
      "h3",
      "h4",
      "p",
      "li",
      "blockquote",
      "pre",
      "td",
      "th"
    ];
    const chunks = [];
    const seen = new Set();
    for (const el of document.querySelectorAll(selectors.join(","))) {
      if (!isVisible(el)) {
        continue;
      }
      const text = redact(el.innerText || el.textContent || "");
      if (!text || text.length < 3 || seen.has(text)) {
        continue;
      }
      seen.add(text);
      chunks.push(text);
      if (chunks.join("\n\n").length > MAX_VISIBLE_TEXT) {
        break;
      }
    }
    return chunks.join("\n\n").slice(0, MAX_VISIBLE_TEXT);
  }

  function collectHeadings() {
    return Array.from(document.querySelectorAll("h1,h2,h3,h4,h5,h6"))
      .filter(isVisible)
      .slice(0, 100)
      .map((el) => ({
        level: Number(el.tagName.slice(1)),
        text: redact(el.innerText || el.textContent || "")
      }))
      .filter((item) => item.text);
  }

  function collectLinks() {
    const pageUrl = new URL(window.location.href);
    const links = [];
    const seen = new Set();
    for (const anchor of document.querySelectorAll("a[href]")) {
      if (!isVisible(anchor)) {
        continue;
      }
      let href;
      try {
        href = new URL(anchor.getAttribute("href"), pageUrl).href;
      } catch {
        continue;
      }
      if (!/^https?:\/\//.test(href) || seen.has(href)) {
        continue;
      }
      const text = redact(anchor.innerText || anchor.textContent || anchor.getAttribute("aria-label") || anchor.title || href);
      seen.add(href);
      const section = nearestSectionLabel(anchor);
      const id = `lnk_${String(links.length + 1).padStart(3, "0")}_${hashString(`${href}\n${text}`).slice(0, 8)}`;
      links.push({ id, href, text: text.slice(0, 180), title: redact(anchor.title || ""), section });
      if (links.length >= 180) {
        break;
      }
    }
    return links;
  }

  function cleanInlineMarkdown(value) {
    return redactSensitive(value)
      .replace(/[ \t\r\n]+/g, " ")
      .trim();
  }

  function cleanBlockMarkdown(value) {
    return redactSensitive(value)
      .replace(/\u00a0/g, " ")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n[ \t]+/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  function escapeMarkdownLabel(value) {
    return cleanInlineMarkdown(value).replace(/([\\[\]])/g, "\\$1");
  }

  function markdownUrl(rawUrl) {
    const raw = String(rawUrl || "").trim();
    if (!raw) {
      return "";
    }
    try {
      const resolved = new URL(raw, window.location.href);
      if (!["http:", "https:", "file:"].includes(resolved.protocol)) {
        return "";
      }
      return resolved.href.replace(/\s/g, "%20").replace(/\)/g, "%29");
    } catch {
      return "";
    }
  }

  function isMarkdownSkippable(el) {
    if (!el || el.closest?.("#genternet-overlay-root")) {
      return true;
    }
    return ["script", "style", "noscript", "template", "svg", "canvas"].includes(el.tagName.toLowerCase());
  }

  function isMarkdownBlockElement(el) {
    return [
      "address", "article", "aside", "blockquote", "dd", "details", "div",
      "dl", "dt", "figcaption", "figure", "footer", "form", "h1", "h2",
      "h3", "h4", "h5", "h6", "header", "hr", "li", "main", "nav", "ol",
      "p", "pre", "section", "table", "ul"
    ].includes(el.tagName.toLowerCase());
  }

  function inlineMarkdown(node) {
    if (!node) {
      return "";
    }
    if (node.nodeType === Node.TEXT_NODE) {
      return redactSensitive(node.nodeValue || "");
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return "";
    }
    const el = node;
    const tag = el.tagName.toLowerCase();
    if (isMarkdownSkippable(el) || !isVisible(el)) {
      return "";
    }
    if (tag === "br") {
      return "\n";
    }
    if (tag === "img") {
      const alt = escapeMarkdownLabel(el.getAttribute("alt") || el.getAttribute("title") || "");
      const src = markdownUrl(el.getAttribute("src") || el.getAttribute("data-src") || "");
      if (src && alt) {
        return `![${alt}](${src})`;
      }
      return alt;
    }
    if (tag === "a") {
      const text = cleanInlineMarkdown(childrenInlineMarkdown(el) || el.getAttribute("aria-label") || el.title || el.href);
      const href = markdownUrl(el.getAttribute("href") || el.href || "");
      if (href && text) {
        return `[${escapeMarkdownLabel(text)}](${href})`;
      }
      return text || href;
    }
    if (tag === "strong" || tag === "b") {
      const text = cleanInlineMarkdown(childrenInlineMarkdown(el));
      return text ? `**${text}**` : "";
    }
    if (tag === "em" || tag === "i") {
      const text = cleanInlineMarkdown(childrenInlineMarkdown(el));
      return text ? `_${text}_` : "";
    }
    if (tag === "code") {
      const text = cleanInlineMarkdown(el.textContent || "");
      return text ? `\`${text.replace(/`/g, "\\`")}\`` : "";
    }
    return childrenInlineMarkdown(el);
  }

  function childrenInlineMarkdown(el) {
    return Array.from(el.childNodes).map(inlineMarkdown).join("");
  }

  function listItemInlineMarkdown(li) {
    return Array.from(li.childNodes)
      .filter((child) => !(child.nodeType === Node.ELEMENT_NODE && ["ul", "ol"].includes(child.tagName.toLowerCase())))
      .map(inlineMarkdown)
      .join("");
  }

  function tableMarkdown(table) {
    const rows = Array.from(table.querySelectorAll("tr"))
      .filter(isVisible)
      .map((row) => Array.from(row.querySelectorAll("th,td"))
        .filter(isVisible)
        .map((cell) => cleanInlineMarkdown(childrenInlineMarkdown(cell)).replace(/\|/g, "\\|"))
      )
      .filter((cells) => cells.length);
    if (!rows.length) {
      return "";
    }
    if (rows.length === 1) {
      return rows[0].join(" | ");
    }
    const width = Math.max(...rows.map((row) => row.length));
    const normalized = rows.map((row) => {
      const next = row.slice();
      while (next.length < width) {
        next.push("");
      }
      return next;
    });
    const header = normalized[0];
    const separator = header.map(() => "---");
    return [header, separator, ...normalized.slice(1)]
      .map((row) => `| ${row.join(" | ")} |`)
      .join("\n");
  }

  function listMarkdown(list, depth = 0) {
    const ordered = list.tagName.toLowerCase() === "ol";
    const lines = [];
    let index = 1;
    for (const li of Array.from(list.children).filter((child) => child.tagName?.toLowerCase() === "li" && isVisible(child))) {
      const marker = ordered ? `${index}.` : "-";
      const text = cleanInlineMarkdown(listItemInlineMarkdown(li));
      lines.push(`${"  ".repeat(depth)}${marker} ${text || "item"}`.trimEnd());
      for (const nested of Array.from(li.children).filter((child) => ["ul", "ol"].includes(child.tagName.toLowerCase()) && isVisible(child))) {
        const nestedMarkdown = listMarkdown(nested, depth + 1);
        if (nestedMarkdown) {
          lines.push(nestedMarkdown);
        }
      }
      index += 1;
    }
    return lines.join("\n");
  }

  function blockMarkdown(el) {
    if (!el || isMarkdownSkippable(el) || !isVisible(el)) {
      return [];
    }
    const tag = el.tagName.toLowerCase();
    if (/^h[1-6]$/.test(tag)) {
      const text = cleanInlineMarkdown(childrenInlineMarkdown(el));
      return text ? [`${"#".repeat(Number(tag.slice(1)))} ${text}`] : [];
    }
    if (tag === "p" || tag === "figcaption" || tag === "summary") {
      const text = cleanInlineMarkdown(childrenInlineMarkdown(el));
      return text ? [text] : [];
    }
    if (tag === "blockquote") {
      const text = cleanBlockMarkdown(markdownBlocksFromChildren(el).join("\n\n") || childrenInlineMarkdown(el));
      return text ? [text.split("\n").map((line) => `> ${line}`).join("\n")] : [];
    }
    if (tag === "pre") {
      const text = cleanBlockMarkdown(el.innerText || el.textContent || "");
      return text ? [`\`\`\`\n${text}\n\`\`\``] : [];
    }
    if (tag === "ul" || tag === "ol") {
      const text = listMarkdown(el);
      return text ? [text] : [];
    }
    if (tag === "table") {
      const text = tableMarkdown(el);
      return text ? [text] : [];
    }
    if (tag === "hr") {
      return ["---"];
    }

    const childBlocks = markdownBlocksFromChildren(el);
    if (childBlocks.length) {
      return childBlocks;
    }
    const text = cleanInlineMarkdown(childrenInlineMarkdown(el));
    return text ? [text] : [];
  }

  function markdownBlocksFromChildren(el) {
    const blocks = [];
    for (const child of Array.from(el.childNodes)) {
      if (child.nodeType === Node.ELEMENT_NODE) {
        if (isMarkdownBlockElement(child)) {
          blocks.push(...blockMarkdown(child));
        } else {
          const text = cleanInlineMarkdown(inlineMarkdown(child));
          if (text) {
            blocks.push(text);
          }
        }
      }
    }
    return blocks;
  }

  function collectRenderedMarkdown() {
    const main = document.querySelector("main");
    const articles = Array.from(document.querySelectorAll("article")).filter(isVisible);
    const root = main || (articles.length === 1 ? articles[0] : document.body);
    if (!root) {
      return "";
    }
    let blocks = blockMarkdown(root);
    const title = redact(document.title || "");
    if (title && blocks[0] === `# ${title}`) {
      blocks = blocks.slice(1);
    }
    const sourceUrl = window.location.href;
    const parts = [
      title ? `# ${title}` : "",
      sourceUrl ? `Source URL: ${sourceUrl}` : "",
      ...blocks
    ].filter(Boolean);
    const deduped = [];
    for (const part of parts) {
      if (part !== deduped[deduped.length - 1]) {
        deduped.push(part);
      }
    }
    return cleanBlockMarkdown(deduped.join("\n\n")).slice(0, MAX_RENDERED_MARKDOWN);
  }

  function nearestSectionLabel(anchor) {
    const container = anchor.closest("section,article,aside,nav,header,footer,main");
    const heading = container?.querySelector?.("h1,h2,h3,h4,h5,h6");
    const labelled = container?.getAttribute?.("aria-label");
    const fallback = anchor.closest("nav") ? "Navigation" : "";
    return redact(labelled || heading?.innerText || heading?.textContent || fallback);
  }

  function mediaPreference(query, trueValue, falseValue = "no-preference") {
    try {
      return window.matchMedia(query).matches ? trueValue : falseValue;
    } catch {
      return falseValue;
    }
  }

  function cleanCssColor(value) {
    const text = String(value || "").trim();
    if (!text || text === "rgba(0, 0, 0, 0)" || text.length > 80) {
      return "";
    }
    return text;
  }

  function computedSystemColor(keyword, property = "color") {
    if (window.CSS?.supports && !window.CSS.supports(property, keyword)) {
      return "";
    }
    const probe = document.createElement("span");
    probe.style.cssText = [
      "position: fixed",
      "left: -9999px",
      "top: -9999px",
      "width: 1px",
      "height: 1px",
      "pointer-events: none"
    ].join(";");
    probe.style[property] = keyword;
    document.documentElement.appendChild(probe);
    const value = window.getComputedStyle(probe)[property];
    probe.remove();
    return cleanCssColor(value);
  }

  function collectSystemColors() {
    const keywords = {
      canvas: "Canvas",
      canvas_text: "CanvasText",
      accent: "AccentColor",
      accent_text: "AccentColorText",
      link: "LinkText",
      highlight: "Highlight",
      highlight_text: "HighlightText"
    };
    const colors = {};
    for (const [name, keyword] of Object.entries(keywords)) {
      const color = computedSystemColor(keyword);
      if (color) {
        colors[name] = color;
      }
    }
    return colors;
  }

  function collectPageColors() {
    const bodyStyle = window.getComputedStyle(document.body);
    const rootStyle = window.getComputedStyle(document.documentElement);
    const link = Array.from(document.querySelectorAll("a[href]")).find(isVisible);
    const linkStyle = link ? window.getComputedStyle(link) : null;
    const metaThemeColor = document.querySelector('meta[name="theme-color"]')?.content || "";
    return {
      background: cleanCssColor(bodyStyle.backgroundColor) || cleanCssColor(rootStyle.backgroundColor),
      text: cleanCssColor(bodyStyle.color) || cleanCssColor(rootStyle.color),
      link: cleanCssColor(linkStyle?.color),
      meta_theme_color: cleanCssColor(metaThemeColor)
    };
  }

  function collectThemeGuidance() {
    return {
      color_scheme: mediaPreference("(prefers-color-scheme: dark)", "dark", "light"),
      contrast: mediaPreference("(prefers-contrast: more)", "more"),
      forced_colors: mediaPreference("(forced-colors: active)", "active", "none"),
      reduced_motion: mediaPreference("(prefers-reduced-motion: reduce)", "reduce"),
      system_colors: collectSystemColors(),
      page_colors: collectPageColors()
    };
  }

  function collectPagePayload() {
    return {
      url: window.location.href,
      title: redact(document.title || ""),
      description: redact(document.querySelector('meta[name="description"]')?.content || ""),
      headings: collectHeadings(),
      visible_text: collectVisibleText(),
      markdown: collectRenderedMarkdown(),
      links: collectLinks(),
      theme_guidance: collectThemeGuidance(),
      captured_at: new Date().toISOString()
    };
  }

  function ensureOverlay() {
    if (state.root && document.documentElement.contains(state.root)) {
      return state.root;
    }
    const staleRoot = document.getElementById("genternet-overlay-root");
    if (staleRoot) {
      staleRoot.remove();
    }
    const root = document.createElement("div");
    root.id = "genternet-overlay-root";
    root.innerHTML = `
      <div class="gn-shell">
        <div class="gn-toolbar">
          <div class="gn-nav" aria-label="Genternet history">
            <button class="gn-button gn-icon-button" data-action="back" title="Back" aria-label="Back" disabled>&larr;</button>
            <button class="gn-button gn-icon-button" data-action="forward" title="Forward" aria-label="Forward" disabled>&rarr;</button>
            <button class="gn-button gn-icon-button" data-action="home" title="Home" aria-label="Home" disabled>
              <svg class="gn-home-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M4 10.8 12 4l8 6.8v8.7h-5.2v-5.4H9.2v5.4H4z"></path>
              </svg>
            </button>
          </div>
          <div class="gn-title">
            <img class="gn-app-icon" alt="" aria-hidden="true">
            <strong>Genternet</strong>
          </div>
          <form class="gn-address" data-role="prompt-form" autocomplete="off">
            <span class="gn-address-domain"></span>
            <input class="gn-address-input" name="prompt" type="text" spellcheck="true" placeholder="Ask this page">
          </form>
          <div class="gn-actions">
            <button class="gn-button primary" data-action="refresh">Refresh</button>
            <button class="gn-button" data-action="close">Close</button>
          </div>
        </div>
        <div class="gn-body">
          <div class="gn-stage">
            <div class="gn-loader">
              <div class="gn-spinner"></div>
              <div>Generating infographic...</div>
            </div>
            <img class="gn-image" alt="Genternet infographic" hidden>
            <div class="gn-selection" hidden></div>
            <span class="gn-status">Ready.</span>
          </div>
          <aside class="gn-panel">
            <h2>Selected region</h2>
            <div class="gn-crop"><span>No region selected.</span></div>
            <div class="gn-details">Grounding pass reserved and disabled.</div>
          </aside>
        </div>
      </div>
    `;
    document.documentElement.appendChild(root);
    state.root = root;
    state.imageEl = root.querySelector(".gn-image");
    state.selectionEl = root.querySelector(".gn-selection");
    state.panelEl = root.querySelector(".gn-panel");
    state.cropEl = root.querySelector(".gn-crop");
    state.detailsEl = root.querySelector(".gn-details");
    state.statusEl = root.querySelector(".gn-status");
    state.promptInputEl = root.querySelector(".gn-address-input");
    state.addressDomainEl = root.querySelector(".gn-address-domain");
    const iconEl = root.querySelector(".gn-app-icon");
    if (iconEl) {
      const iconUrl = extensionAssetUrl("icons/icon32.png");
      if (iconUrl) {
        iconEl.src = iconUrl;
      } else {
        iconEl.hidden = true;
      }
    }
    updateSourceAddress();

    root.querySelector('[data-action="back"]').addEventListener("click", () => navigateHistory(-1));
    root.querySelector('[data-action="forward"]').addEventListener("click", () => navigateHistory(1));
    root.querySelector('[data-action="home"]').addEventListener("click", navigateHome);
    if (state.addressDomainEl) {
      state.addressDomainEl.addEventListener("click", onAddressDomainClick);
      state.addressDomainEl.addEventListener("keydown", onAddressDomainKeyDown);
    }
    root.querySelector('[data-action="refresh"]').addEventListener("click", () => visualizePage());
    root.querySelector('[data-role="prompt-form"]').addEventListener("submit", onPromptSubmit);
    root.querySelector('[data-action="close"]').addEventListener("click", closeOverlay);
    state.imageEl.addEventListener("pointerdown", onImagePointerDown);
    state.imageEl.addEventListener("pointermove", onImagePointerMove);
    state.imageEl.addEventListener("pointerup", onImagePointerUp);
    state.imageEl.addEventListener("pointercancel", onImagePointerCancel);
    document.addEventListener("keydown", onDocumentKeyDown, true);
    applyDebugPanelSetting();
    return root;
  }

  function applyDebugPanelSetting() {
    const enabled = normalizeImageSettings(state.imageSettings).debugPanel;
    if (state.root) {
      state.root.classList.toggle("gn-debug-panel-on", enabled);
    }
    if (state.panelEl) {
      state.panelEl.hidden = !enabled;
    }
  }

  function closeOverlay() {
    cancelImageRegionSelection();
    document.removeEventListener("keydown", onDocumentKeyDown, true);
    if (state.root) {
      state.root.remove();
    }
    state = {
      root: null,
      imageEl: null,
      selectionEl: null,
      panelEl: null,
      cropEl: null,
      detailsEl: null,
      statusEl: null,
      promptInputEl: null,
      addressDomainEl: null,
      sessionId: null,
      contextId: null,
      imageDataUrl: null,
      activeSourceLink: null,
      hotzones: [],
      isGenerating: false,
      generationKind: null,
      generationToken: state.generationToken + 1,
      drag: null,
      history: [],
      historyIndex: -1,
      imageSettings: state.imageSettings
    };
  }

  function setStatus(text) {
    ensureOverlay();
    state.statusEl.textContent = text;
  }

  function setDetails(text) {
    ensureOverlay();
    state.detailsEl.textContent = text;
  }

  function sourceLinkFromResult(result, fallbackZone) {
    const href = result?.link_url || fallbackZone?.link_href || "";
    if (!href) {
      return null;
    }
    return {
      id: result?.link_id || fallbackZone?.link_id || "",
      href,
      text: result?.link_text || fallbackZone?.link_text || href
    };
  }

  function setActiveSourceLink(link) {
    state.activeSourceLink = link && link.href ? link : null;
    updateSourceAddress();
  }

  function updateSourceAddress() {
    const link = state.activeSourceLink;
    const href = link?.href || "";
    const canOpen = Boolean(href) && !state.isGenerating;
    if (state.addressDomainEl) {
      state.addressDomainEl.textContent = href ? sourceAddressLabel(href) : currentDomainLabel();
      state.addressDomainEl.title = href || window.location.href;
      state.addressDomainEl.classList.toggle("is-source-link", canOpen);
      if (href) {
        state.addressDomainEl.setAttribute("role", "button");
        state.addressDomainEl.setAttribute("aria-label", `Open ${href}`);
        state.addressDomainEl.setAttribute("aria-disabled", canOpen ? "false" : "true");
        state.addressDomainEl.tabIndex = canOpen ? 0 : -1;
      } else {
        state.addressDomainEl.removeAttribute("role");
        state.addressDomainEl.removeAttribute("aria-label");
        state.addressDomainEl.removeAttribute("aria-disabled");
        state.addressDomainEl.removeAttribute("tabindex");
      }
    }
  }

  function onAddressDomainClick(event) {
    if (!state.activeSourceLink?.href || state.isGenerating) {
      return;
    }
    event.preventDefault();
    openActiveSourceLink();
  }

  function onAddressDomainKeyDown(event) {
    if (!state.activeSourceLink?.href || state.isGenerating || (event.key !== "Enter" && event.key !== " ")) {
      return;
    }
    event.preventDefault();
    openActiveSourceLink();
  }

  async function openActiveSourceLink() {
    if (state.isGenerating || !state.activeSourceLink?.href) {
      return;
    }
    const href = state.activeSourceLink.href;
    if (typeof chrome !== "undefined" && chrome.runtime?.sendMessage) {
      try {
        const response = await chrome.runtime.sendMessage({
          type: "GENTERNET_OPEN_SOURCE_TAB",
          url: href
        });
        if (!response?.ok) {
          if (response?.error === "Unsupported visual-flow-runner message.") {
            window.open(href, "_blank", "noopener,noreferrer");
            return;
          }
          setStatus(response?.error || "Could not open source.");
        }
        return;
      } catch (error) {
        setStatus(error?.message || "Could not open source.");
        return;
      }
    }
    window.open(href, "_blank", "noopener,noreferrer");
  }

  function showLoader(show) {
    const root = ensureOverlay();
    root.querySelector(".gn-loader").hidden = !show;
    state.imageEl.hidden = !state.imageDataUrl;
  }

  function syncBusyUi() {
    if (!state.root) {
      return;
    }
    const busy = state.isGenerating;
    state.root.querySelectorAll("[data-action='refresh']").forEach((button) => {
      button.disabled = busy;
    });
    if (state.imageEl) {
      state.imageEl.classList.toggle("is-disabled", busy);
      state.imageEl.setAttribute("aria-busy", busy ? "true" : "false");
    }
    if (state.promptInputEl) {
      state.promptInputEl.disabled = busy;
    }
    if (busy) {
      clearSelection();
    }
    updateSourceAddress();
    updateHistoryButtons();
  }

  function promptPreview(text) {
    const clean = String(text || "").replace(/\s+/g, " ").trim();
    if (clean.length <= 72) {
      return clean;
    }
    return `${clean.slice(0, 69)}...`;
  }

  function onPromptSubmit(event) {
    event.preventDefault();
    const prompt = state.promptInputEl?.value?.trim() || "";
    if (!prompt) {
      return;
    }
    focusFromPrompt(prompt);
  }

  function updateHistoryButtons() {
    if (!state.root) {
      return;
    }
    const backButton = state.root.querySelector("[data-action='back']");
    const forwardButton = state.root.querySelector("[data-action='forward']");
    const homeButton = state.root.querySelector("[data-action='home']");
    if (backButton) {
      backButton.disabled = state.isGenerating || state.historyIndex <= 0;
    }
    if (forwardButton) {
      forwardButton.disabled = state.isGenerating || state.historyIndex < 0 || state.historyIndex >= state.history.length - 1;
    }
    if (homeButton) {
      homeButton.disabled = state.isGenerating || state.historyIndex < 0 || currentHistoryEntryIsRoot();
    }
  }

  function currentHistoryEntryIsRoot() {
    const rootEntry = state.history[0];
    const currentEntry = state.history[state.historyIndex];
    return Boolean(
      rootEntry &&
      currentEntry &&
      rootEntry.contextId === currentEntry.contextId &&
      rootEntry.imageDataUrl === currentEntry.imageDataUrl
    );
  }

  function resetCropPreview() {
    if (!state.cropEl) {
      return;
    }
    state.cropEl.innerHTML = "<span>No region selected.</span>";
  }

  function pushHistoryEntry(entry) {
    if (state.historyIndex < state.history.length - 1) {
      state.history = state.history.slice(0, state.historyIndex + 1);
    }
    state.history.push(entry);
    state.historyIndex = state.history.length - 1;
    updateHistoryButtons();
  }

  function applyHistoryEntry(entry) {
    state.sessionId = entry.sessionId;
    state.contextId = entry.contextId;
    state.imageDataUrl = entry.imageDataUrl;
    state.hotzones = Array.isArray(entry.hotzones) ? entry.hotzones : [];
    state.activeSourceLink = entry.sourceLink || null;
    state.imageEl.src = state.imageDataUrl;
    state.imageEl.hidden = false;
    setStatus(entry.status || "Visual mode ready. Click or drag an infographic region.");
    setDetails(entry.details || "Grounding: disabled");
    if (entry.cropDataUrl) {
      showCrop(entry.cropDataUrl);
    } else {
      resetCropPreview();
    }
    clearSelection();
    showLoader(false);
    updateSourceAddress();
    updateHistoryButtons();
  }

  function navigateHistory(delta) {
    if (state.isGenerating) {
      setStatus(state.generationKind === "focus" ? "Drill-down already generating..." : "Infographic already generating...");
      return;
    }
    const nextIndex = state.historyIndex + delta;
    if (nextIndex < 0 || nextIndex >= state.history.length) {
      return;
    }
    state.historyIndex = nextIndex;
    applyHistoryEntry(state.history[state.historyIndex]);
  }

  function navigateHome() {
    if (state.isGenerating) {
      setStatus(state.generationKind === "focus" ? "Drill-down already generating..." : "Infographic already generating...");
      return;
    }
    const rootEntry = state.history[0];
    if (!rootEntry || currentHistoryEntryIsRoot()) {
      return;
    }
    if (state.historyIndex < state.history.length - 1) {
      state.history = state.history.slice(0, state.historyIndex + 1);
    }
    const homeEntry = { ...rootEntry };
    state.history.push(homeEntry);
    state.historyIndex = state.history.length - 1;
    applyHistoryEntry(homeEntry);
  }

  function beginGeneration(kind) {
    ensureOverlay();
    if (state.isGenerating) {
      state.root.style.display = "";
      setStatus(state.generationKind === "focus" ? "Drill-down already generating..." : "Infographic already generating...");
      showLoader(true);
      return null;
    }
    state.isGenerating = true;
    state.generationKind = kind;
    state.generationToken += 1;
    syncBusyUi();
    showLoader(true);
    return state.generationToken;
  }

  function endGeneration(token) {
    if (token !== state.generationToken) {
      return;
    }
    state.isGenerating = false;
    state.generationKind = null;
    syncBusyUi();
    showLoader(false);
  }

  async function postJson(path, body) {
    if (typeof chrome === "undefined" || !chrome.runtime?.sendMessage) {
      throw new Error("Genternet extension runtime is unavailable.");
    }
    const response = await chrome.runtime.sendMessage({
      type: "GENTERNET_HARNESS_POST",
      path,
      body
    });
    if (!response?.ok) {
      throw new Error(response?.error || "Genternet runtime request failed.");
    }
    return response.json;
  }

  async function visualizePage() {
    ensureOverlay();
    state.root.style.display = "";
    const token = beginGeneration("page");
    if (!token) {
      return;
    }
    setStatus("Extracting page...");
    setDetails("Grounding pass reserved and disabled.");
    try {
      const payload = {
        ...collectPagePayload(),
        ...imageSettingsPayload()
      };
      setStatus("Calling agentic harness...");
      const result = await postJson("/api/visualize", payload);
      if (token !== state.generationToken) {
        return;
      }
      state.sessionId = result.session_id;
      state.contextId = result.context_id;
      state.imageDataUrl = result.image_data_url;
      state.hotzones = Array.isArray(result.hotzones) ? result.hotzones : [];
      setActiveSourceLink(null);
      state.imageEl.src = state.imageDataUrl;
      endGeneration(token);
      const status = "Visual mode ready. Click or drag an infographic region.";
      const activeTheme = normalizeImageSettings(state.imageSettings).theme.mode;
      const details = [
        `Selected theme: ${THEME_LABELS[activeTheme] || activeTheme}`,
        `Content theme: ${result.theme || "n/a"}`,
        `LLM: ${result.models?.llm || "n/a"}`,
        `Image provider: ${result.models?.txt2img_provider || state.imageSettings.provider || "n/a"}`,
        `Image model: ${result.models?.txt2img_model || result.models?.txt2img || state.imageSettings.model || "n/a"}`,
        "Grounding: disabled"
      ].join("\n");
      pushHistoryEntry({
        sessionId: state.sessionId,
        contextId: state.contextId,
        imageDataUrl: state.imageDataUrl,
        hotzones: state.hotzones,
        status,
        details,
        cropDataUrl: null,
        sourceLink: null
      });
      setStatus(status);
      setDetails(details);
    } catch (error) {
      endGeneration(token);
      const message = error.message || String(error);
      setStatus(`Failed: ${message.slice(0, 160)}`);
      applyDebugPanelSetting();
      setDetails(message);
    }
  }

  function findHotzone(x, y) {
    return state.hotzones.find((zone) => (
      x >= zone.x &&
      y >= zone.y &&
      x <= zone.x + zone.w &&
      y <= zone.y + zone.h
    )) || {
      id: "free_click",
      label: "free click",
      x: Math.max(0, x - 0.16),
      y: Math.max(0, y - 0.12),
      w: 0.32,
      h: 0.24
    };
  }

  function clamp01(value) {
    return Math.min(1, Math.max(0, value));
  }

  function renderedImageRect() {
    const box = state.imageEl.getBoundingClientRect();
    const naturalWidth = state.imageEl.naturalWidth || box.width;
    const naturalHeight = state.imageEl.naturalHeight || box.height;
    if (!box.width || !box.height || !naturalWidth || !naturalHeight) {
      return {
        left: box.left,
        top: box.top,
        width: box.width,
        height: box.height,
        right: box.right,
        bottom: box.bottom
      };
    }

    const imageRatio = naturalWidth / naturalHeight;
    const boxRatio = box.width / box.height;
    let width;
    let height;
    let left;
    let top;

    if (imageRatio > boxRatio) {
      width = box.width;
      height = width / imageRatio;
      left = box.left;
      top = box.top + (box.height - height) / 2;
    } else {
      height = box.height;
      width = height * imageRatio;
      left = box.left + (box.width - width) / 2;
      top = box.top;
    }

    return {
      left,
      top,
      width,
      height,
      right: left + width,
      bottom: top + height
    };
  }

  function imagePointFromEvent(event) {
    const rect = renderedImageRect();
    return {
      x: clamp01((event.clientX - rect.left) / rect.width),
      y: clamp01((event.clientY - rect.top) / rect.height),
      inside: (
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom
      )
    };
  }

  function zoneFromPoints(start, current) {
    const x = Math.min(start.x, current.x);
    const y = Math.min(start.y, current.y);
    const w = Math.abs(current.x - start.x);
    const h = Math.abs(current.y - start.y);
    return { x, y, w, h };
  }

  function selectionIsLargeEnough(zone) {
    const rect = renderedImageRect();
    return zone.w * rect.width >= 10 && zone.h * rect.height >= 10;
  }

  function renderSelection(zone) {
    if (!state.selectionEl || !state.imageEl || !selectionIsLargeEnough(zone)) {
      clearSelection();
      return;
    }
    const stageRect = state.selectionEl.parentElement.getBoundingClientRect();
    const imageRect = renderedImageRect();
    state.selectionEl.hidden = false;
    state.selectionEl.style.left = `${imageRect.left - stageRect.left + zone.x * imageRect.width}px`;
    state.selectionEl.style.top = `${imageRect.top - stageRect.top + zone.y * imageRect.height}px`;
    state.selectionEl.style.width = `${zone.w * imageRect.width}px`;
    state.selectionEl.style.height = `${zone.h * imageRect.height}px`;
  }

  function clearSelection() {
    if (!state.selectionEl) {
      return;
    }
    state.selectionEl.hidden = true;
    state.selectionEl.removeAttribute("style");
  }

  function releaseImagePointerCapture(pointerId) {
    if (!state.imageEl || pointerId == null || typeof state.imageEl.hasPointerCapture !== "function") {
      return;
    }
    try {
      if (state.imageEl.hasPointerCapture(pointerId)) {
        state.imageEl.releasePointerCapture(pointerId);
      }
    } catch {
      // Pointer capture can disappear if the browser has already cancelled it.
    }
  }

  function cancelImageRegionSelection(options = {}) {
    if (!state.drag) {
      return false;
    }
    const pointerId = state.drag.pointerId;
    state.drag = null;
    releaseImagePointerCapture(pointerId);
    clearSelection();
    if (options.updateStatus) {
      setStatus("Selection cancelled.");
    }
    return true;
  }

  function onDocumentKeyDown(event) {
    if (event.key !== "Escape" || !state.drag) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    cancelImageRegionSelection({ updateStatus: true });
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  async function cropImageDataUrl(src, zone) {
    const img = await loadImage(src);
    const sx = Math.max(0, Math.floor(zone.x * img.naturalWidth));
    const sy = Math.max(0, Math.floor(zone.y * img.naturalHeight));
    const sw = Math.min(img.naturalWidth - sx, Math.floor(zone.w * img.naturalWidth));
    const sh = Math.min(img.naturalHeight - sy, Math.floor(zone.h * img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, sw);
    canvas.height = Math.max(1, sh);
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/png");
  }

  function showCrop(dataUrl) {
    state.cropEl.innerHTML = "";
    const img = document.createElement("img");
    img.alt = "Cropped infographic region";
    img.src = dataUrl;
    state.cropEl.appendChild(img);
  }

  async function focusImageRegion(zone, point, label) {
    if (state.isGenerating) {
      setStatus(state.generationKind === "focus" ? "Drill-down already generating..." : "Infographic already generating...");
      return;
    }
    if (!state.sessionId || !state.imageDataUrl) {
      return;
    }
    const token = beginGeneration("focus");
    if (!token) {
      return;
    }
    const moreRequest = zone.id === "more_cta" || zone.action === "same_page_more" || zone.continuation === "same_page_more";
    const focusLabel = label || zone.label || "selected region";
    setStatus(moreRequest ? "Adding more detail..." : `Focusing ${focusLabel}...`);
    try {
      const cropDataUrl = await cropImageDataUrl(state.imageDataUrl, zone);
      showCrop(cropDataUrl);
      setDetails(moreRequest
        ? `Selected region: More\nAdding more source-grounded text about the current image.\n\nGrounding: disabled`
        : `Selected region: ${focusLabel}\nUsing the crop plus same-page article context for drill-down.\n\nGrounding: disabled`);
      const result = await postJson("/api/focus", {
        session_id: state.sessionId,
        context_id: state.contextId,
        x: point.x,
        y: point.y,
        region_id: zone.id,
        region_label: focusLabel,
        item_id: zone.item_id || "",
        link_id: zone.link_id || "",
        link_url: zone.link_href || "",
        action: zone.action || "",
        continuation: zone.continuation || "",
        crop_data_url: cropDataUrl,
        ...imageSettingsPayload()
      });
      if (token !== state.generationToken) {
        return;
      }
      if (result.action === "regenerate_infographic" && result.image_data_url) {
        state.imageDataUrl = result.image_data_url;
        state.contextId = result.context_id || state.contextId;
        state.hotzones = Array.isArray(result.hotzones) ? result.hotzones : state.hotzones;
        const sourceLink = sourceLinkFromResult(result, zone);
        setActiveSourceLink(sourceLink);
        state.imageEl.src = state.imageDataUrl;
        endGeneration(token);
        const sourceLine = sourceLink ? `\nSource: ${sourceLink.text || sourceLink.href}\n${sourceLink.href}` : "";
        const linkFetchLine = result.linked_page?.source === "linked_page_fetch"
          ? `\nLinked page consumed: ${result.linked_page.chars || "n/a"} chars`
          : "";
        const imageLine = result.models
          ? `\nImage: ${result.models.txt2img_provider || "n/a"} / ${result.models.txt2img_model || result.models.txt2img || "n/a"}`
          : `\nImage: ${state.imageSettings.provider} / ${state.imageSettings.model}`;
        const status = moreRequest ? "More detailed infographic ready." : "Focused infographic ready.";
        const details = `Topic: ${result.selected_topic || "n/a"}\n${result.selected_context || ""}${sourceLine}${linkFetchLine}${imageLine}\n\nGrounding: disabled`;
        pushHistoryEntry({
          sessionId: state.sessionId,
          contextId: state.contextId,
          imageDataUrl: state.imageDataUrl,
          hotzones: state.hotzones,
          status,
          details,
          cropDataUrl,
          sourceLink
        });
        setStatus(status);
        setDetails(details);
        return;
      }
      endGeneration(token);
      setStatus("No action selected.");
      setDetails(`${result.reason || "Click did not map to a source action."}\n\nGrounding: disabled`);
    } catch (error) {
      endGeneration(token);
      const message = error.message || String(error);
      setStatus(`Focus failed: ${message.slice(0, 160)}`);
      applyDebugPanelSetting();
      setDetails(message);
    }
  }

  async function focusFromPrompt(prompt) {
    if (state.isGenerating) {
      setStatus(state.generationKind === "focus" ? "Drill-down already generating..." : "Infographic already generating...");
      return;
    }
    if (!state.sessionId || !state.imageDataUrl) {
      setStatus("Generate the page infographic first.");
      return;
    }
    const token = beginGeneration("prompt");
    if (!token) {
      return;
    }
    const shortPrompt = promptPreview(prompt);
    setStatus(`Asking: ${shortPrompt}`);
    resetCropPreview();
    setDetails(`Prompt: ${prompt}\nUsing the page article context directly.\n\nGrounding: disabled`);
    try {
      const result = await postJson("/api/focus", {
        session_id: state.sessionId,
        context_id: state.contextId,
        x: 0.5,
        y: 0.5,
        region_id: "direct_prompt",
        region_label: shortPrompt || "direct prompt",
        interaction_mode: "direct_prompt",
        user_prompt: prompt,
        ...imageSettingsPayload()
      });
      if (token !== state.generationToken) {
        return;
      }
      if (result.action === "regenerate_infographic" && result.image_data_url) {
        state.imageDataUrl = result.image_data_url;
        state.contextId = result.context_id || state.contextId;
        state.hotzones = Array.isArray(result.hotzones) ? result.hotzones : state.hotzones;
        const sourceLink = sourceLinkFromResult(result, null);
        setActiveSourceLink(sourceLink);
        state.imageEl.src = state.imageDataUrl;
        endGeneration(token);
        if (state.promptInputEl) {
          state.promptInputEl.value = "";
        }
        const sourceLine = sourceLink ? `\nSource: ${sourceLink.text || sourceLink.href}\n${sourceLink.href}` : "";
        const imageLine = result.models
          ? `\nImage: ${result.models.txt2img_provider || "n/a"} / ${result.models.txt2img_model || result.models.txt2img || "n/a"}`
          : `\nImage: ${state.imageSettings.provider} / ${state.imageSettings.model}`;
        const status = "Focused infographic ready.";
        const details = `Prompt: ${prompt}\nTopic: ${result.selected_topic || "n/a"}\n${result.selected_context || ""}${sourceLine}${imageLine}\n\nGrounding: disabled`;
        pushHistoryEntry({
          sessionId: state.sessionId,
          contextId: state.contextId,
          imageDataUrl: state.imageDataUrl,
          hotzones: state.hotzones,
          status,
          details,
          cropDataUrl: null,
          sourceLink
        });
        setStatus(status);
        setDetails(details);
        return;
      }
      endGeneration(token);
      setStatus("No action selected.");
      setDetails(`${result.reason || "Prompt did not map to a source action."}\n\nGrounding: disabled`);
    } catch (error) {
      endGeneration(token);
      const message = error.message || String(error);
      setStatus(`Prompt failed: ${message.slice(0, 160)}`);
      applyDebugPanelSetting();
      setDetails(message);
    }
  }

  function onImagePointerDown(event) {
    if (event.button !== 0 || state.isGenerating || !state.sessionId || !state.imageDataUrl) {
      if (state.isGenerating) {
        setStatus(state.generationKind === "focus" ? "Drill-down already generating..." : "Infographic already generating...");
      }
      return;
    }
    event.preventDefault();
    const point = imagePointFromEvent(event);
    if (!point.inside) {
      return;
    }
    state.drag = {
      pointerId: event.pointerId,
      start: point,
      current: point,
      active: true
    };
    clearSelection();
    state.imageEl.setPointerCapture(event.pointerId);
  }

  function onImagePointerMove(event) {
    if (!state.drag || !state.drag.active || event.pointerId !== state.drag.pointerId) {
      return;
    }
    event.preventDefault();
    state.drag.current = imagePointFromEvent(event);
    renderSelection(zoneFromPoints(state.drag.start, state.drag.current));
  }

  function onImagePointerCancel(event) {
    if (!state.drag || event.pointerId !== state.drag.pointerId) {
      return;
    }
    cancelImageRegionSelection();
  }

  function onImagePointerUp(event) {
    if (!state.drag || event.pointerId !== state.drag.pointerId) {
      return;
    }
    event.preventDefault();
    const drag = state.drag;
    state.drag = null;
    if (state.imageEl.hasPointerCapture(event.pointerId)) {
      state.imageEl.releasePointerCapture(event.pointerId);
    }
    const end = imagePointFromEvent(event);
    const rawZone = zoneFromPoints(drag.start, end);
    const isDragSelection = selectionIsLargeEnough(rawZone);
    clearSelection();

    if (isDragSelection) {
      const zone = {
        id: "drag_selection",
        label: "selected region",
        x: rawZone.x,
        y: rawZone.y,
        w: rawZone.w,
        h: rawZone.h
      };
      const center = {
        x: zone.x + zone.w / 2,
        y: zone.y + zone.h / 2
      };
      focusImageRegion(zone, center, "selected region");
      return;
    }

    const point = imagePointFromEvent(event);
    const zone = findHotzone(point.x, point.y);
    focusImageRegion(zone, point, zone.label);
  }

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message && (message.type === "GENTERNET_VISUALIZE_V2" || message.type === "GENTERNET_VISUALIZE")) {
      state.imageSettings = normalizeImageSettings(message.settings);
      applyDebugPanelSetting();
      visualizePage().then(() => sendResponse({ ok: true })).catch((error) => {
        sendResponse({ ok: false, error: error.message || String(error) });
      });
      return true;
    }
    if (message && (message.type === "GENTERNET_CLOSE_V2" || message.type === "GENTERNET_CLOSE")) {
      closeOverlay();
      sendResponse({ ok: true });
      return false;
    }
    return false;
  });
})();
