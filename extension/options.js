const SETTINGS_KEY = "genternetImageSettings";
const DEFAULT_PROVIDER = "xai";
const DEFAULT_LLM = {
  provider: "openai-compatible",
  baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
  apiKey: "",
  model: "gemini-3.1-flash-lite-preview",
  supportsJsonSchema: true,
  supportsVision: true
};
const DEFAULT_MODELS = {
  xai: "grok-imagine-image",
  replicate: "xai/grok-imagine-image:3032db31147241f86351f0d7ab1ffd5150dcb482bcb873580f15d8cb8970a812",
  fal: "fal-ai/qwen-image-2/text-to-image",
  "openai-images": "gpt-image-1"
};
const DEFAULT_IMAGE_BASE_URLS = {
  xai: "https://api.x.ai/v1",
  replicate: "https://api.replicate.com/v1",
  fal: "https://queue.fal.run",
  "openai-images": "https://api.openai.com/v1"
};
const PROVIDERS = new Set(Object.keys(DEFAULT_MODELS));
const THEME_DEFINITIONS = [
  { mode: "default", label: "Default" },
  { mode: "boringcore", label: "Boringcore" },
  { mode: "gothic", label: "Gothic" },
  { mode: "vapoor_wave", label: "Vapoor Wave" },
  { mode: "terminal_cli", label: "Terminal / CLI" },
  { mode: "child_illustrations", label: "Child Illustrations" },
  { mode: "windows_95", label: "Windows 95" },
  { mode: "internet_memes", label: "Internet Memes" },
  { mode: "custom", label: "Custom" }
];
const THEME_MODES = new Set(THEME_DEFINITIONS.map((theme) => theme.mode));
const THEME_LABELS = Object.fromEntries(THEME_DEFINITIONS.map((theme) => [theme.mode, theme.label]));
const FONT_SIZE_RULE = "Text smaller than 18 px is forbidden. All labels, captions, ribbons, legends, callouts, and tiny annotations must stay at 18 px or larger.";
const TEXT_DENSITY_RULE = "Increase information density without shrinking type: each major card should include a headline plus one or two source-grounded context lines or compact bullets. Prefer fewer, richer panels over sparse labels. Preserve useful actors, dates, quantities, mechanisms, evidence, and consequences while keeping all visible text at 18 px or larger.";
const DEFAULT_THEME_PROMPT = `Use this visual theme for every generated infographic prompt.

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
- Adapt browser/page theme guidance as palette direction only. Readability wins over exact color matching.`;
const BORINGCORE_THEME_PROMPT = `Use this visual theme for every generated infographic prompt.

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
- Adapt browser/page theme guidance as palette direction only. Readability and corporate-grade polish win over exact color matching.`;
const THEME_PROMPTS = {
  default: DEFAULT_THEME_PROMPT,
  boringcore: BORINGCORE_THEME_PROMPT,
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
- Do not make it polite, muted, corporate, minimalist, or tasteful. The style should be chaotic meme energy with factual content inside it.`,
  custom: DEFAULT_THEME_PROMPT
};

const form = document.getElementById("settingsForm");
const llmBaseUrlInput = document.getElementById("llmBaseUrl");
const llmApiKeyInput = document.getElementById("llmApiKey");
const llmModelInput = document.getElementById("llmModel");
const llmJsonSchemaInput = document.getElementById("llmJsonSchema");
const llmVisionInput = document.getElementById("llmVision");
const providerSelect = document.getElementById("provider");
const imageBaseUrlInput = document.getElementById("imageBaseUrl");
const imageApiKeyInput = document.getElementById("imageApiKey");
const modelInput = document.getElementById("modelName");
const debugPanelInput = document.getElementById("debugPanel");
const themeModeInputs = Array.from(document.querySelectorAll('input[name="themeMode"]'));
const themePromptTextareas = new Map(
  Array.from(document.querySelectorAll("[data-theme-prompt]")).map((textarea) => [
    textarea.dataset.themePrompt,
    textarea
  ])
);
const themeEditButtons = Array.from(document.querySelectorAll("[data-theme-edit]"));
const useDefaultModelButton = document.getElementById("useDefaultModel");
const clearSettingsButton = document.getElementById("clearSettings");
const saveAndStartButton = document.getElementById("saveAndStart");
const statusEl = document.getElementById("status");
const readyStateEl = document.getElementById("readyState");
const summaryLlmEl = document.getElementById("summaryLlm");
const summaryProviderEl = document.getElementById("summaryProvider");
const summaryModelEl = document.getElementById("summaryModel");
const summaryThemeEl = document.getElementById("summaryTheme");
const summaryDebugEl = document.getElementById("summaryDebug");

let lastProvider = DEFAULT_PROVIDER;
let pendingTab = null;
let savedComplete = false;
let hasUnsavedChanges = false;

function hasCompleteSettings(value) {
  const settings = normalizeSettings(value);
  const llmNeedsKey = requiresApiKey(settings.llm.baseUrl);
  const imageNeedsKey = requiresApiKey(settings.image.baseUrl);
  return Boolean(
    settings.llm.baseUrl &&
    settings.llm.model &&
    (!llmNeedsKey || settings.llm.apiKey) &&
    settings.image.provider &&
    settings.image.baseUrl &&
    settings.image.model &&
    (!imageNeedsKey || settings.image.apiKey)
  );
}

function requiresApiKey(baseUrl) {
  try {
    const parsed = new URL(baseUrl);
    return !["localhost", "127.0.0.1", "::1"].includes(parsed.hostname) && !parsed.hostname.endsWith(".local");
  } catch {
    return true;
  }
}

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
  const mode = THEME_MODES.has(theme.mode) ? theme.mode : "default";
  const rawPrompts = theme.prompts && typeof theme.prompts === "object" ? theme.prompts : {};
  const legacyPrompts = {
    default: theme.defaultPrompt || theme.default_prompt,
    custom: theme.customPrompt || theme.custom_prompt
  };
  const prompts = {};
  THEME_DEFINITIONS.forEach(({ mode: themeMode }) => {
    const prompt = upgradeBundledThemePrompt(themeMode, String(rawPrompts[themeMode] || legacyPrompts[themeMode] || THEME_PROMPTS[themeMode] || "").trim());
    prompts[themeMode] = ensureTextDensityRule(ensureFontSizeRule(prompt || THEME_PROMPTS[themeMode] || DEFAULT_THEME_PROMPT));
  });
  return {
    mode,
    prompts,
    defaultPrompt: prompts.default,
    customPrompt: prompts.custom
  };
}

function selectedThemePrompt(theme) {
  const normalized = normalizeTheme(theme);
  return normalized.prompts[normalized.mode] || normalized.defaultPrompt;
}

function normalizeSettings(value) {
  const llmRaw = value?.llm && typeof value.llm === "object" ? value.llm : {};
  const llm = {
    provider: "openai-compatible",
    baseUrl: String(llmRaw.baseUrl || llmRaw.base_url || value?.llmBaseUrl || DEFAULT_LLM.baseUrl).trim().replace(/\/+$/, ""),
    apiKey: String(llmRaw.apiKey || llmRaw.api_key || value?.llmApiKey || DEFAULT_LLM.apiKey).trim(),
    model: String(llmRaw.model || value?.llmModel || DEFAULT_LLM.model).trim(),
    supportsJsonSchema: (llmRaw.supportsJsonSchema ?? llmRaw.supports_json_schema ?? value?.llmSupportsJsonSchema ?? DEFAULT_LLM.supportsJsonSchema) !== false,
    supportsVision: (llmRaw.supportsVision ?? llmRaw.supports_vision ?? value?.llmSupportsVision ?? DEFAULT_LLM.supportsVision) !== false
  };
  const imageRaw = value?.image && typeof value.image === "object" ? value.image : {};
  const legacyProvider = value?.provider || value?.txt2img_provider || value?.image_provider;
  const provider = PROVIDERS.has(imageRaw.provider)
    ? imageRaw.provider
    : PROVIDERS.has(legacyProvider)
      ? legacyProvider
      : DEFAULT_PROVIDER;
  const model = String(imageRaw.model || value?.model || value?.modelName || value?.txt2img_model || "").trim() || DEFAULT_MODELS[provider];
  const image = {
    provider,
    baseUrl: String(imageRaw.baseUrl || imageRaw.base_url || value?.imageBaseUrl || DEFAULT_IMAGE_BASE_URLS[provider]).trim().replace(/\/+$/, ""),
    apiKey: String(imageRaw.apiKey || imageRaw.api_key || value?.imageApiKey || "").trim(),
    model
  };
  return {
    llm,
    image,
    provider,
    model,
    theme: normalizeTheme(value?.theme),
    debugPanel: value?.debugPanel === true
  };
}

function formSettings() {
  const prompts = {};
  themePromptTextareas.forEach((textarea, mode) => {
    prompts[mode] = textarea.value;
  });
  return normalizeSettings({
    llm: {
      provider: "openai-compatible",
      baseUrl: llmBaseUrlInput.value,
      apiKey: llmApiKeyInput.value,
      model: llmModelInput.value,
      supportsJsonSchema: llmJsonSchemaInput.checked,
      supportsVision: llmVisionInput.checked
    },
    image: {
      provider: providerSelect.value,
      baseUrl: imageBaseUrlInput.value,
      apiKey: imageApiKeyInput.value,
      model: modelInput.value
    },
    theme: {
      mode: themeModeInputs.find((input) => input.checked)?.value || "default",
      prompts
    },
    debugPanel: debugPanelInput.checked
  });
}

function setStatus(text, kind = "") {
  statusEl.textContent = text;
  if (kind) {
    statusEl.dataset.kind = kind;
  } else {
    delete statusEl.dataset.kind;
  }
}

function updateSummary(settings = formSettings()) {
  summaryLlmEl.textContent = settings.llm.model ? `${settings.llm.model} @ ${settings.llm.baseUrl}` : "not set";
  summaryProviderEl.textContent = settings.image.provider;
  summaryModelEl.textContent = settings.image.model;
  summaryThemeEl.textContent = THEME_LABELS[settings.theme.mode] || settings.theme.mode;
  summaryDebugEl.textContent = settings.debugPanel ? "on" : "off";
  if (hasUnsavedChanges) {
    readyStateEl.textContent = "Unsaved changes. Save before using the toolbar shortcut.";
    readyStateEl.dataset.kind = "needs-setup";
  } else {
    readyStateEl.textContent = savedComplete
      ? "Saved settings found. Toolbar click starts generation."
      : "Save LLM, image provider, models, and API keys before using the toolbar shortcut.";
    readyStateEl.dataset.kind = savedComplete ? "ready" : "needs-setup";
  }

  if (pendingTab) {
    const label = pendingTab.title || pendingTab.url || "pending page";
    saveAndStartButton.textContent = `Save and start: ${label.length > 42 ? `${label.slice(0, 39)}...` : label}`;
    saveAndStartButton.disabled = false;
  } else {
    saveAndStartButton.textContent = "Save and start pending page";
    saveAndStartButton.disabled = true;
  }
}

async function loadSettingsState() {
  try {
    return await chrome.runtime.sendMessage({ type: "GENTERNET_GET_SETTINGS_STATE" });
  } catch {
    const stored = await chrome.storage.local.get(SETTINGS_KEY);
    return {
      settings: normalizeSettings(stored[SETTINGS_KEY]),
      complete: hasCompleteSettings(stored[SETTINGS_KEY]),
      pendingTab: null
    };
  }
}

function applySettingsToForm(settings) {
  llmBaseUrlInput.value = settings.llm.baseUrl;
  llmApiKeyInput.value = settings.llm.apiKey;
  llmModelInput.value = settings.llm.model;
  llmJsonSchemaInput.checked = settings.llm.supportsJsonSchema;
  llmVisionInput.checked = settings.llm.supportsVision;
  providerSelect.value = settings.image.provider;
  imageBaseUrlInput.value = settings.image.baseUrl;
  imageApiKeyInput.value = settings.image.apiKey;
  modelInput.value = settings.image.model;
  modelInput.placeholder = DEFAULT_MODELS[settings.image.provider];
  themeModeInputs.forEach((input) => {
    input.checked = input.value === settings.theme.mode;
  });
  themePromptTextareas.forEach((textarea, mode) => {
    textarea.value = settings.theme.prompts[mode] || THEME_PROMPTS[mode] || DEFAULT_THEME_PROMPT;
  });
  debugPanelInput.checked = settings.debugPanel;
  lastProvider = settings.image.provider;
}

function markUnsaved() {
  hasUnsavedChanges = true;
  updateSummary(formSettings());
}

async function saveSettings() {
  const settings = formSettings();
  if (!hasCompleteSettings(settings)) {
    const requiredInputs = [llmBaseUrlInput, llmModelInput, imageBaseUrlInput, modelInput];
    if (requiresApiKey(llmBaseUrlInput.value)) {
      requiredInputs.push(llmApiKeyInput);
    }
    if (requiresApiKey(imageBaseUrlInput.value)) {
      requiredInputs.push(imageApiKeyInput);
    }
    const firstMissing = requiredInputs.find((input) => !input.value.trim());
    if (firstMissing) {
      firstMissing.focus();
    }
    throw new Error("Fill in LLM and image provider base URLs, model names, and required API keys before saving.");
  }
  if (!selectedThemePrompt(settings.theme)) {
    const editor = themePromptTextareas.get(settings.theme.mode) || themePromptTextareas.get("default");
    editor.hidden = false;
    editor.focus();
    throw new Error("Theme prompt cannot be empty.");
  }
  await chrome.storage.local.set({ [SETTINGS_KEY]: settings });
  savedComplete = true;
  hasUnsavedChanges = false;
  updateSummary(settings);
  return settings;
}

providerSelect.addEventListener("change", () => {
  const provider = providerSelect.value;
  const previousDefault = DEFAULT_MODELS[lastProvider];
  if (!modelInput.value.trim() || modelInput.value.trim() === previousDefault) {
    modelInput.value = DEFAULT_MODELS[provider];
  }
  const previousBaseUrl = DEFAULT_IMAGE_BASE_URLS[lastProvider];
  if (!imageBaseUrlInput.value.trim() || imageBaseUrlInput.value.trim() === previousBaseUrl) {
    imageBaseUrlInput.value = DEFAULT_IMAGE_BASE_URLS[provider];
  }
  modelInput.placeholder = DEFAULT_MODELS[provider];
  lastProvider = provider;
  markUnsaved();
});

[
  llmBaseUrlInput,
  llmApiKeyInput,
  llmModelInput,
  imageBaseUrlInput,
  imageApiKeyInput
].forEach((input) => {
  input.addEventListener("input", () => {
    markUnsaved();
  });
});

[
  llmJsonSchemaInput,
  llmVisionInput
].forEach((input) => {
  input.addEventListener("change", () => {
    markUnsaved();
  });
});

modelInput.addEventListener("input", () => {
  markUnsaved();
});

debugPanelInput.addEventListener("change", () => {
  markUnsaved();
});

themeModeInputs.forEach((input) => {
  input.addEventListener("change", () => {
    markUnsaved();
  });
});

themePromptTextareas.forEach((textarea) => {
  textarea.addEventListener("input", () => {
    markUnsaved();
  });
});

themeEditButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const textarea = themePromptTextareas.get(button.dataset.themeEdit);
    if (!textarea) {
      return;
    }
    textarea.hidden = !textarea.hidden;
    if (!textarea.hidden) {
      textarea.focus();
    }
  });
});

useDefaultModelButton.addEventListener("click", () => {
  modelInput.value = DEFAULT_MODELS[providerSelect.value];
  markUnsaved();
});

clearSettingsButton.addEventListener("click", async () => {
  await chrome.storage.local.remove(SETTINGS_KEY);
  applySettingsToForm(normalizeSettings());
  savedComplete = false;
  hasUnsavedChanges = false;
  updateSummary(formSettings());
  setStatus("Saved settings cleared. The toolbar icon will open this page until you save again.");
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    await saveSettings();
    setStatus("Settings saved. The toolbar icon will now start generation.", "success");
  } catch (error) {
    setStatus(error.message || String(error), "error");
  }
});

saveAndStartButton.addEventListener("click", async () => {
  try {
    setStatus("Saving settings and starting the pending page...");
    const settings = await saveSettings();
    const response = await chrome.runtime.sendMessage({
      type: "GENTERNET_VISUALIZE_PENDING_TAB",
      settings
    });
    if (response?.error) {
      setStatus(response.error, "error");
      return;
    }
    pendingTab = null;
    updateSummary(settings);
    setStatus("Generation started on the pending page.", "success");
  } catch (error) {
    setStatus(error.message || String(error), "error");
  }
});

loadSettingsState()
  .then((state) => {
    const settings = normalizeSettings(state?.settings);
    pendingTab = state?.pendingTab || null;
    savedComplete = state?.complete === true;
    hasUnsavedChanges = false;
    applySettingsToForm(settings);
    updateSummary(settings);
    setStatus(
      state?.complete
        ? "Settings are ready."
        : "Review and save these defaults to enable toolbar-click generation.",
      state?.complete ? "success" : ""
    );
  })
  .catch((error) => {
    setStatus(error.message || String(error), "error");
  });
