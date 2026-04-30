(() => {
  const Shared = globalThis.GenternetShared || (typeof require !== "undefined" ? require("./shared.js") : null);
  const Prompts = globalThis.GenternetPrompts || (typeof require !== "undefined" ? require("./prompts.js") : null);
  const Schemas = globalThis.GenternetSchemas || (typeof require !== "undefined" ? require("./schemas.js") : null);
  const LLM = globalThis.GenternetLLM || (typeof require !== "undefined" ? require("./llm-openai-compatible.js") : null);
  const Images = globalThis.GenternetImages || (typeof require !== "undefined" ? require("./image-providers.js") : null);

  const MAX_MARKDOWN_CHARS = 60000;
  const MAX_VISIBLE_TEXT_CHARS = 40000;
  const MAX_LINK_CONTENT_CHARS = 30000;
  const MAX_LINKS = 160;
  const GROUNDING = { enabled: false, status: "disabled" };
  const FONT_SIZE_RULE = "Text smaller than 18 px is forbidden. All labels, captions, ribbons, legends, callouts, and tiny annotations must stay at 18 px or larger.";
  const TXT2IMG_LANGUAGE_RULE = "Write this txt2img prompt and all generated infographic text in English by default. If the source page or user prompt is in another language, translate the prompt instructions and visible labels to English while preserving proper nouns, product names, source titles, and short quoted terms only when needed for factual accuracy.";
  const TEXT_DENSITY_RULE = "Increase information density without shrinking type: each major card should include a headline plus one or two source-grounded context lines or compact bullets. Prefer fewer, richer panels over sparse labels. Preserve useful actors, dates, quantities, mechanisms, evidence, and consequences while keeping all visible text at 18 px or larger.";
  const memorySessions = new Map();

  function cleanText(value) {
    return typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";
  }

  function rawText(value) {
    return typeof value === "string" ? value.trim() : "";
  }

  function ensureFontSizeRule(prompt) {
    const text = rawText(prompt);
    if (!text) {
      return FONT_SIZE_RULE;
    }
    return /\b18\s*px\b/i.test(text) && /forbid/i.test(text)
      ? text
      : `${text}\n\n${FONT_SIZE_RULE}`;
  }

  function ensureTxt2imgLanguageRule(prompt) {
    const text = rawText(prompt);
    if (!text) {
      return TXT2IMG_LANGUAGE_RULE;
    }
    return /English by default/i.test(text) && /txt2img|image[- ]generation|image prompt/i.test(text)
      ? text
      : `${text}\n\n${TXT2IMG_LANGUAGE_RULE}`;
  }

  function ensureTextDensityRule(prompt) {
    const text = rawText(prompt);
    if (!text) {
      return TEXT_DENSITY_RULE;
    }
    return /information density/i.test(text) || /fewer, richer panels/i.test(text)
      ? text
      : `${text}\n\n${TEXT_DENSITY_RULE}`;
  }

  function finalizeImagePrompt(prompt) {
    return ensureTxt2imgLanguageRule(ensureTextDensityRule(prompt));
  }

  function truncate(value, limit) {
    const text = String(value || "");
    return text.length <= limit ? text : `${text.slice(0, limit)}\n\n[...truncated...]`;
  }

  function utcNow() {
    return new Date().toISOString();
  }

  function id() {
    if (globalThis.crypto?.randomUUID) {
      return globalThis.crypto.randomUUID();
    }
    return `id_${Date.now().toString(36)}_${Math.random().toString(36).slice(2)}`;
  }

  function hashString(value) {
    let hash = 2166136261;
    const text = String(value || "");
    for (let index = 0; index < text.length; index += 1) {
      hash ^= text.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(36);
  }

  function normalizeLinks(rawLinks) {
    if (!Array.isArray(rawLinks)) {
      return [];
    }
    const links = [];
    const seen = new Set();
    rawLinks.forEach((item, index) => {
      if (!item || typeof item !== "object") {
        return;
      }
      const href = cleanText(item.href);
      const text = cleanText(item.text) || cleanText(item.title);
      const title = cleanText(item.title);
      const section = cleanText(item.section);
      if (!href || seen.has(href) || !/^https?:\/\//.test(href)) {
        return;
      }
      seen.add(href);
      let linkId = cleanText(item.id);
      if (!/^lnk_[a-zA-Z0-9_-]+$/.test(linkId)) {
        linkId = `lnk_${String(index + 1).padStart(3, "0")}_${hashString(`${href}\n${text}`).slice(0, 8)}`;
      }
      const link = { id: linkId, href, text: text.slice(0, 180) };
      if (title) {
        link.title = title.slice(0, 180);
      }
      if (section) {
        link.section = section.slice(0, 180);
      }
      links.push(link);
    });
    return links.slice(0, MAX_LINKS);
  }

  function cleanColor(value) {
    const text = cleanText(value);
    if (!text || text.length > 80) {
      return "";
    }
    return /^(#[0-9a-fA-F]{3,8}|rgba?\([^)]+\)|hsla?\([^)]+\)|color\([^)]+\)|[a-zA-Z]+)$/.test(text) ? text : "";
  }

  function normalizeThemeGuidance(rawTheme) {
    if (!rawTheme || typeof rawTheme !== "object") {
      return {};
    }
    const pick = (name, allowed) => {
      const value = cleanText(rawTheme[name]).toLowerCase();
      return allowed.has(value) ? value : "";
    };
    const pageColors = {};
    if (rawTheme.page_colors && typeof rawTheme.page_colors === "object") {
      ["background", "text", "link", "meta_theme_color"].forEach((key) => {
        const color = cleanColor(rawTheme.page_colors[key]);
        if (color) {
          pageColors[key] = color;
        }
      });
    }
    const systemColors = {};
    if (rawTheme.system_colors && typeof rawTheme.system_colors === "object") {
      ["canvas", "canvas_text", "accent", "accent_text", "link", "highlight", "highlight_text"].forEach((key) => {
        const color = cleanColor(rawTheme.system_colors[key]);
        if (color) {
          systemColors[key] = color;
        }
      });
    }
    const theme = {};
    const colorScheme = pick("color_scheme", new Set(["dark", "light"]));
    const contrast = pick("contrast", new Set(["more", "less", "custom", "no-preference"]));
    const forcedColors = pick("forced_colors", new Set(["active", "none"]));
    const reducedMotion = pick("reduced_motion", new Set(["reduce", "no-preference"]));
    if (colorScheme) theme.color_scheme = colorScheme;
    if (contrast) theme.contrast = contrast;
    if (forcedColors) theme.forced_colors = forcedColors;
    if (reducedMotion) theme.reduced_motion = reducedMotion;
    if (Object.keys(pageColors).length) theme.page_colors = pageColors;
    if (Object.keys(systemColors).length) theme.system_colors = systemColors;
    return theme;
  }

  function buildFallbackMarkdown(payload, links) {
    const title = cleanText(payload.title) || "Untitled page";
    const visibleText = truncate(cleanText(payload.visible_text), MAX_VISIBLE_TEXT_CHARS);
    const headings = Array.isArray(payload.headings) ? payload.headings : [];
    const headingLines = headings.slice(0, 80).map((heading) => {
      const level = Math.max(1, Math.min(Number(heading?.level || 2), 6));
      const text = cleanText(heading?.text);
      return text ? `${"#".repeat(level)} ${text}` : "";
    }).filter(Boolean);
    const linkLines = links.slice(0, 80).map((link) => `- [${link.text || link.href}](${link.href})`);
    return [
      `# ${title}`,
      cleanText(payload.url) ? `Source URL: ${cleanText(payload.url)}` : "",
      headingLines.join("\n"),
      "## Visible page text",
      visibleText,
      "## Extracted links",
      linkLines.join("\n")
    ].filter(Boolean).join("\n\n").trim();
  }

  function stripHtml(html) {
    return String(html || "")
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi, (_match, level, content) => `\n${"#".repeat(Number(level))} ${content.replace(/<[^>]+>/g, " ")}\n`)
      .replace(/<\/(p|div|section|article|li|tr|h[1-6])>/gi, "\n")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/\n{3,}/g, "\n\n")
      .replace(/[ \t]{2,}/g, " ")
      .trim();
  }

  async function fetchUrlMarkdown(url) {
    if (!/^https?:\/\//.test(cleanText(url))) {
      return [null, { source: "server_fetch_skipped", reason: "url is not fetchable http(s)" }];
    }
    try {
      const response = await fetch(url, { headers: { Accept: "text/html,text/plain;q=0.8,*/*;q=0.1" } });
      const contentType = response.headers.get("content-type") || "";
      const body = await response.text();
      const markdown = contentType.includes("html") ? `Source URL: ${url}\n\n${stripHtml(body)}` : body.trim();
      if (!markdown) {
        return [null, { source: "server_fetch_empty", content_type: contentType }];
      }
      return [truncate(markdown, MAX_MARKDOWN_CHARS), { source: "server_fetch_html", content_type: contentType, chars: markdown.length }];
    } catch (error) {
      return [null, { source: "server_fetch_failed", reason: error?.message || String(error) }];
    }
  }

  function payloadRenderedMarkdown(payload) {
    const markdown = rawText(payload.markdown);
    if (!markdown) {
      return [null, { source: "missing_client_markdown", reason: "extension did not send rendered markdown" }];
    }
    return [truncate(markdown, MAX_MARKDOWN_CHARS), {
      source: "client_rendered_dom",
      chars: markdown.length,
      truncated: markdown.length > MAX_MARKDOWN_CHARS
    }];
  }

  function sameOrigin(a, b) {
    try {
      const first = new URL(a);
      const second = new URL(b);
      return first.protocol === second.protocol && first.host === second.host;
    } catch {
      return false;
    }
  }

  function isPrivateOrLocalUrl(value) {
    try {
      const parsed = new URL(value);
      const host = parsed.hostname.toLowerCase();
      return parsed.protocol !== "http:" && parsed.protocol !== "https:"
        || ["localhost", "127.0.0.1", "::1"].includes(host)
        || host.startsWith("10.")
        || host.startsWith("192.168.")
        || /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(host)
        || host.endsWith(".local")
        || host.endsWith(".internal");
    } catch {
      return true;
    }
  }

  async function fetchLinkContent(link, sourcePageUrl) {
    if (!link?.href) {
      return [null, { source: "none", reason: "no clicked link" }];
    }
    const href = cleanText(link.href);
    if (!(sameOrigin(sourcePageUrl, href) || isPrivateOrLocalUrl(href))) {
      return [null, { source: "skipped", reason: "linked page is not same-origin or local/private", href, link_id: link.id }];
    }
    const [markdown, meta] = await fetchUrlMarkdown(href);
    return [markdown ? truncate(markdown, MAX_LINK_CONTENT_CHARS) : null, { ...meta, href, link_id: link.id }];
  }

  function linkIndex(links) {
    return Object.fromEntries(links.filter((link) => cleanText(link.id)).map((link) => [link.id, link]));
  }

  function textTerms(value) {
    const stop = new Set(["the", "and", "for", "with", "from", "this", "that", "page"]);
    return new Set((String(value || "").toLowerCase().match(/[a-z0-9][a-z0-9-]{2,}/g) || []).filter((term) => !stop.has(term)));
  }

  function inferItemLinkIds(item, links) {
    const terms = textTerms(["label", "headline", "importance_reason", "source_evidence"].map((key) => cleanText(item[key])).join(" "));
    if (!terms.size) {
      return [];
    }
    const scored = links.map((link) => {
      const path = (() => {
        try {
          return new URL(link.href).pathname.replace(/\//g, " ");
        } catch {
          return "";
        }
      })();
      const linkTerms = textTerms([link.text, link.title, path].map(cleanText).join(" "));
      return [Array.from(terms).filter((term) => linkTerms.has(term)).length, link.id];
    }).filter(([score]) => score > 0);
    scored.sort((a, b) => b[0] - a[0]);
    return scored.slice(0, 2).map((item) => item[1]);
  }

  function normalizeInfographicLinks(infographic, links) {
    if (!Array.isArray(infographic.items)) {
      infographic.items = [];
      return infographic;
    }
    const known = linkIndex(links);
    infographic.items = infographic.items.map((rawItem, index) => {
      if (!rawItem || typeof rawItem !== "object") {
        return rawItem;
      }
      const item = { ...rawItem };
      item.id = cleanText(item.id) || `item_${String(index + 1).padStart(2, "0")}`;
      const ids = Array.isArray(item.source_link_ids) ? item.source_link_ids.map(cleanText).filter((linkId) => known[linkId]) : [];
      item.source_link_ids = (ids.length ? ids : inferItemLinkIds(item, links)).slice(0, 3);
      return item;
    });
    return infographic;
  }

  function primaryChildLink(links, pageUrl) {
    let page;
    try {
      page = new URL(pageUrl);
    } catch {
      return null;
    }
    const pagePath = `${page.pathname.replace(/\/$/, "")}/`;
    const candidates = [];
    links.forEach((link) => {
      let parsed;
      try {
        parsed = new URL(link.href);
      } catch {
        return;
      }
      if (parsed.protocol !== page.protocol || parsed.host !== page.host) {
        return;
      }
      const linkPath = `${parsed.pathname.replace(/\/$/, "")}/`;
      if (linkPath === pagePath || !linkPath.startsWith(pagePath)) {
        return;
      }
      let score = linkPath.split("/").length - pagePath.split("/").length;
      const label = cleanText(link.text).toLowerCase();
      if (label.includes("open") || label.includes("detail") || label.includes("deep")) {
        score += 10;
      }
      candidates.push([score, link]);
    });
    candidates.sort((a, b) => b[0] - a[0]);
    return candidates[0]?.[1] || null;
  }

  function attachPrimaryChildLink(infographic, links, pageUrl) {
    if (!Array.isArray(infographic.items) || !infographic.items.length || typeof infographic.items[0] !== "object") {
      return infographic;
    }
    if (Array.isArray(infographic.items[0].source_link_ids) && infographic.items[0].source_link_ids.length) {
      return infographic;
    }
    const child = primaryChildLink(links, pageUrl);
    if (child) {
      infographic.items[0].source_link_ids = [child.id];
    }
    return infographic;
  }

  function defaultHotzones() {
    return [
      { id: "hero", label: "main idea panel", x: 0.04, y: 0.16, w: 0.92, h: 0.34 },
      { id: "card_a", label: "supporting card A", x: 0.04, y: 0.50, w: 0.30, h: 0.18 },
      { id: "card_b", label: "supporting card B", x: 0.35, y: 0.50, w: 0.30, h: 0.18 },
      { id: "card_c", label: "supporting card C", x: 0.66, y: 0.50, w: 0.30, h: 0.18 },
      { id: "tool_a", label: "secondary strip A", x: 0.04, y: 0.69, w: 0.30, h: 0.12 },
      { id: "tool_b", label: "secondary strip B", x: 0.35, y: 0.69, w: 0.30, h: 0.12 },
      { id: "tool_c", label: "secondary strip C", x: 0.66, y: 0.69, w: 0.30, h: 0.12 },
      { id: "bottom", label: "bottom ribbon", x: 0.04, y: 0.92, w: 0.92, h: 0.07 }
    ];
  }

  function moreHotzone() {
    return {
      id: "more_cta",
      label: "More",
      action: "same_page_more",
      x: 0.84,
      y: 0.84,
      w: 0.12,
      h: 0.055
    };
  }

  function firstItemLink(item, links) {
    const known = linkIndex(links);
    if (!Array.isArray(item?.source_link_ids)) {
      return null;
    }
    for (const rawId of item.source_link_ids) {
      const link = known[cleanText(rawId)];
      if (link) {
        return link;
      }
    }
    return null;
  }

  function buildHotzones(items, links, options = {}) {
    const zones = defaultHotzones().map((zone) => ({ ...zone }));
    if (!Array.isArray(items)) {
      if (options.includeMore !== false) {
        zones.push(moreHotzone());
      }
      return zones;
    }
    const ranked = items.filter((item) => item && typeof item === "object").sort((a, b) => {
      const rankA = Number(a.rank || 999);
      const rankB = Number(b.rank || 999);
      const scoreA = Number(a.importance_score || 0);
      const scoreB = Number(b.importance_score || 0);
      return rankA === rankB ? scoreB - scoreA : rankA - rankB;
    });
    ranked.slice(0, zones.length).forEach((item, index) => {
      const zone = zones[index];
      const label = cleanText(item.headline) || cleanText(item.label) || zone.label;
      zone.item_id = cleanText(item.id);
      zone.item_label = label;
      zone.label = label ? `${zone.label}: ${label}` : zone.label;
      const link = firstItemLink(item, links);
      if (link) {
        zone.link_id = link.id;
        zone.link_href = link.href;
        zone.link_text = link.text || link.href;
      }
    });
    if (options.includeMore !== false) {
      zones.push(moreHotzone());
    }
    return zones;
  }

  function buildVisualizeUserText(payload, markdown, links, markdownMeta) {
    const now = new Date().toUTCString().replace("GMT", "UTC");
    return JSON.stringify({
      task: "Create one standalone TLDR infographic image prompt for this page.",
      date_hint: now,
      page: {
        title: cleanText(payload.title),
        url: cleanText(payload.url),
        domain: (() => {
          try { return new URL(cleanText(payload.url)).host; } catch { return ""; }
        })()
      },
      theme_guidance: normalizeThemeGuidance(payload.theme_guidance),
      theme_prompt: ensureFontSizeRule(rawText(payload.theme_prompt) || Prompts.DEFAULT_THEME_PROMPT),
      theme_mode: cleanText(payload.theme_mode) || "default",
      txt2img_language: {
        default_language: "English",
        instruction: TXT2IMG_LANGUAGE_RULE
      },
      text_density: {
        instruction: TEXT_DENSITY_RULE
      },
      continuation: {
        more_cta_persistent: true,
        more_cta_label: "More",
        more_cta_position: "small bottom-right button, x 84%-96%, y 84%-90%",
        instruction: "Always include a small persistent More CTA button as part of the image. It means the user wants more source-grounded text and detail about the current render, not remaining-page navigation."
      },
      markdown_source: markdownMeta,
      links: links.slice(0, MAX_LINKS),
      grounding: { reserved: true, enabled: false, instruction: "Do not run grounding verification in this version." },
      markdown: truncate(markdown, MAX_MARKDOWN_CHARS)
    }, null, 2);
  }

  function summarizeContext(context, includePrompt) {
    const summary = {
      id: context?.id,
      parent_id: context?.parent_id,
      depth: context?.depth,
      kind: context?.kind,
      title: context?.title,
      selected_topic: context?.selected_topic,
      selected_context: context?.selected_context,
      link_id: context?.link_id,
      link_url: context?.link_url,
      link_text: context?.link_text,
      items: context?.items || []
    };
    if (includePrompt) {
      summary.image_prompt = truncate(context?.image_prompt || "", 12000);
    }
    return summary;
  }

  function generatedPromptHistory(session, contextId) {
    return contextPath(session, contextId).map((context, index) => ({
      step: index + 1,
      id: context.id,
      parent_id: context.parent_id,
      depth: context.depth,
      kind: context.kind,
      title: cleanText(context.title),
      selected_topic: cleanText(context.selected_topic),
      selected_context: cleanText(context.selected_context),
      image_prompt: truncate(context.image_prompt || "", 6000)
    }));
  }

  function contentCoverageSummary(session, currentContext, moreRequest) {
    const history = generatedPromptHistory(session, currentContext.id);
    return {
      previous_topics: history.map((context) => context.selected_topic || context.title).filter(Boolean),
      previous_contexts: history.map((context) => context.selected_context).filter(Boolean).slice(-8),
      prompt_count: history.length,
      current_render_query: truncate(currentRenderQuery(session, currentContext), 3000),
      instruction: moreRequest
        ? "Avoid repeating the same claims, card framing, labels, or wording from generated_prompt_history. Add a new layer of source-grounded detail about the current render."
        : "Use the history only to preserve continuity with the current page session."
    };
  }

  function getSessionContext(session, contextId) {
    session.contexts = session.contexts && typeof session.contexts === "object" ? session.contexts : {};
    if (contextId && session.contexts[contextId]) {
      return session.contexts[contextId];
    }
    if (session.current_context_id && session.contexts[session.current_context_id]) {
      return session.contexts[session.current_context_id];
    }
    if (session.root_context_id && session.contexts[session.root_context_id]) {
      return session.contexts[session.root_context_id];
    }
    const fallback = {
      id: "legacy-root",
      parent_id: null,
      depth: 0,
      kind: "overview",
      title: session.infographic?.theme || "Page overview",
      selected_topic: session.infographic?.theme || "Page overview",
      selected_context: "Original whole-page infographic overview.",
      image_prompt: session.infographic?.image_prompt || "",
      items: session.infographic?.items || []
    };
    session.contexts[fallback.id] = fallback;
    session.root_context_id = fallback.id;
    session.current_context_id = fallback.id;
    return fallback;
  }

  function contextPath(session, contextId) {
    const contexts = session.contexts || {};
    const path = [];
    const seen = new Set();
    let currentId = contextId;
    while (currentId && !seen.has(currentId) && contexts[currentId]) {
      seen.add(currentId);
      const current = contexts[currentId];
      path.push(current);
      currentId = current.parent_id;
    }
    return path.reverse().slice(-8);
  }

  function createGeneratedContext(session, options) {
    const parent = options.parent_id ? getSessionContext(session, options.parent_id) : null;
    const contextId = id();
    const context = {
      id: contextId,
      parent_id: parent?.id || null,
      depth: parent ? Number(parent.depth || 0) + 1 : 0,
      kind: options.kind,
      created_at: utcNow(),
      title: options.title,
      selected_topic: options.selected_topic,
      selected_context: options.selected_context,
      image_prompt: options.image_prompt,
      items: options.items || [],
      link_id: options.link_id || null,
      link_url: options.link_url || null,
      link_text: options.link_text || null
    };
    session.contexts = session.contexts || {};
    session.contexts[contextId] = context;
    session.current_context_id = contextId;
    if (!session.root_context_id) {
      session.root_context_id = contextId;
    }
    return context;
  }

  function getLinkById(links, linkId) {
    return linkId ? linkIndex(links)[cleanText(linkId)] || null : null;
  }

  function sameUrl(a, b) {
    try {
      const normalize = (value) => {
        const parsed = new URL(value);
        parsed.hash = "";
        parsed.pathname = parsed.pathname.replace(/\/$/, "");
        return parsed.toString();
      };
      return normalize(a) === normalize(b);
    } catch {
      return false;
    }
  }

  function getLinkByUrl(links, url) {
    return cleanText(url) ? links.find((link) => sameUrl(link.href, url)) || null : null;
  }

  function findItemById(items, itemId) {
    return Array.isArray(items) && itemId ? items.find((item) => cleanText(item?.id) === cleanText(itemId)) || null : null;
  }

  function resolveClickedLink(payload, session, parentContext) {
    const links = Array.isArray(session.links) ? session.links : [];
    const direct = getLinkById(links, payload.link_id) || getLinkByUrl(links, payload.link_url);
    if (direct) {
      return direct;
    }
    const itemId = cleanText(payload.item_id);
    const item = findItemById(parentContext.items, itemId) || findItemById(session.infographic?.items, itemId);
    if (item) {
      const link = firstItemLink(item, links);
      if (link) {
        return link;
      }
    }
    return getLinkById(links, parentContext.link_id) || getLinkByUrl(links, parentContext.link_url);
  }

  function validateFocusReferenceLink(focus, links) {
    const link = getLinkById(links, focus.link_id) || getLinkByUrl(links, focus.link_url);
    if (!link) {
      delete focus.link_id;
      delete focus.link_url;
      delete focus.link_text;
      return focus;
    }
    focus.link_id = link.id;
    focus.link_url = link.href;
    focus.link_text = focus.link_text || link.text;
    return focus;
  }

  function focusEvidenceLines(markdown, query, limit = 8) {
    const lines = String(markdown || "").split(/\n+/).map((line) => line.trim()).filter((line) => line && !line.startsWith("Source URL:"));
    const terms = textTerms(query);
    if (!terms.size) {
      return lines.slice(0, limit);
    }
    const scored = lines.slice(0, 240).map((line, index) => {
      const lineTerms = textTerms(line);
      return [Array.from(terms).filter((term) => lineTerms.has(term)).length, -index, line];
    }).filter(([score]) => score > 0);
    scored.sort((a, b) => b[0] - a[0] || b[1] - a[1]);
    return (scored.length ? scored.map((item) => item[2]) : lines).slice(0, limit);
  }

  function isMoreRequest(payload) {
    const regionId = cleanText(payload.region_id).toLowerCase();
    const regionLabel = cleanText(payload.region_label).toLowerCase();
    const action = cleanText(payload.action).toLowerCase();
    const continuation = cleanText(payload.continuation).toLowerCase();
    return (
      regionId === "more_cta" ||
      regionLabel === "more" ||
      action === "same_page_more" ||
      continuation === "same_page_more"
    );
  }

  function currentRenderQuery(session, parentContext) {
    const contexts = contextPath(session, parentContext?.id);
    const parts = [];
    contexts.forEach((context) => {
      parts.push(context.title, context.selected_topic, context.selected_context);
      if (Array.isArray(context.items)) {
        context.items.forEach((item) => {
          parts.push(item.label, item.headline, item.importance_reason, item.source_evidence);
        });
      }
    });
    parts.push(parentContext?.image_prompt);
    if (Array.isArray(session.infographic?.items)) {
      session.infographic.items.forEach((item) => {
        parts.push(item.label, item.headline, item.importance_reason, item.source_evidence);
      });
    }
    return parts.map(cleanText).filter(Boolean).join(" ");
  }

  function samePageFallbackPrompt(payload, session, parentContext, focus) {
    const page = session.page || {};
    const topic = cleanText(focus.selected_topic)
      || cleanText(payload.user_prompt)
      || cleanText(payload.region_label)
      || cleanText(parentContext.selected_topic)
      || cleanText(page.title)
      || "Selected region";
    const query = [payload.user_prompt, topic, payload.region_label, parentContext.title, parentContext.selected_topic].map(cleanText).join(" ");
    const evidence = focusEvidenceLines(session.markdown, query).map((line) => `- ${line.slice(0, 220)}`).join("\n")
      || "- Use only the original same-page source markdown already provided to Genternet.";
    return `**IMAGE PROMPT - 4:3 TLDR infographic, "${topic}"**

Create a clean editorial 4:3 visual briefing from the same source page. The user
selected a Genternet region or direct prompt; elaborate that chosen scope into a
standalone TLDR without external search or generic assumptions.

Header title: **"${topic}"**
Selected-scope context: ${cleanText(focus.selected_context) || cleanText(payload.region_label) || "Selected region"}

Source facts to preserve:
${evidence}

Supporting cards:
- What this selected region says, with one compact context line.
- Why it matters in the article, including a concrete actor, constraint, date,
  quantity, or consequence when the source provides one.
- The evidence, mechanism, timeline, actor, or consequence the page gives.

Bottom ribbon: **"Source: ${cleanText(page.url) || "same source page"}"**

Style: ${ensureFontSizeRule(rawText(payload.theme_prompt) || Prompts.DEFAULT_THEME_PROMPT)}
${TXT2IMG_LANGUAGE_RULE}
${TEXT_DENSITY_RULE}
Text smaller than 18 px is forbidden. All labels, captions, ribbons, legends,
callouts, and tiny annotations must stay at 18 px or larger.
Strict 4:3 aspect ratio.`;
  }

  function linkedFallbackPrompt(clickedLink, linkedMarkdown) {
    const title = cleanText(clickedLink.text) || cleanText(clickedLink.href) || "Linked page";
    const evidence = String(linkedMarkdown || "").split(/\n+/).map((line) => line.trim()).filter(Boolean).slice(0, 6).join("; ").slice(0, 900);
    const source = (() => { try { return new URL(clickedLink.href).host; } catch { return clickedLink.href; } })();
    return `**IMAGE PROMPT - 4:3 TLDR infographic, "${title}"**

Create a clean editorial 4:3 visual briefing from the clicked linked source
page. Use only the source facts below.

Source facts to preserve:
${evidence}

Supporting cards:
- What the linked page says, with one compact context line.
- The key sequence, rule, or mechanism, including source-specific actors,
  dates, quantities, or constraints when available.
- The explicit constraint or risk and why it matters.

Bottom ribbon: **"Source: ${source}"**
${TXT2IMG_LANGUAGE_RULE}
${TEXT_DENSITY_RULE}
Text smaller than 18 px is forbidden. All labels, captions, ribbons, legends,
callouts, and tiny annotations must stay at 18 px or larger.
Strict 4:3 aspect ratio.`;
  }

  function moreFallbackPrompt(payload, session, parentContext, focus) {
    const page = session.page || {};
    const topic = cleanText(focus.selected_topic) || cleanText(parentContext.selected_topic) || "More detail";
    const query = currentRenderQuery(session, parentContext) || topic;
    const evidence = focusEvidenceLines(session.markdown, query, 10).map((line) => `- ${line.slice(0, 220)}`).join("\n")
      || "- Use source markdown from the same page to add more detail about the current generated view.";
    return `**IMAGE PROMPT - 4:3 TLDR infographic, "${topic}"**

Create a more detailed version of the current infographic. The user selected
the small persistent **More** CTA, so do not explain the button itself and do not
jump to unrelated remaining page sections. Add more source-grounded text about
the current render while keeping every visible text element at 18 px or larger.

Header title: **"${topic}"**
Current-render context: ${cleanText(focus.selected_context) || cleanText(parentContext.selected_context) || "More detail about the current image."}

Source facts to preserve and expand:
${evidence}

Supporting cards:
- More detail about the current main idea, selected topic, or visible card,
  using 1-2 compact context lines rather than only labels.
- Extra evidence, actors, mechanisms, dates, quantities, or consequences from
  the same page.
- Short readable labels and captions; more text is requested, but no tiny type.

Bottom ribbon: **"Source: ${cleanText(page.url) || "same source page"}"**
Include the small persistent bottom-right **More** CTA button again.

Style: ${ensureFontSizeRule(rawText(payload.theme_prompt) || Prompts.DEFAULT_THEME_PROMPT)}
${TXT2IMG_LANGUAGE_RULE}
${TEXT_DENSITY_RULE}
Strict 4:3 aspect ratio.`;
  }

  function buildFocusUserText(payload, session, clickedLink, linkedMarkdown, linkedMarkdownMeta) {
    const currentContextId = cleanText(payload.context_id) || session.current_context_id;
    const currentContext = getSessionContext(session, currentContextId);
    const directPrompt = cleanText(payload.interaction_mode) === "direct_prompt" || cleanText(payload.region_id) === "direct_prompt";
    const moreRequest = isMoreRequest(payload);
    return JSON.stringify({
      task: moreRequest
        ? "Add more source-grounded text and detail about the current generated view."
        : "Create a deeper adaptive infographic prompt for the clicked segment or direct user prompt.",
      interaction_mode: moreRequest ? "same_page_more" : directPrompt ? "direct_prompt" : "image_region",
      user_prompt: cleanText(payload.user_prompt),
      clicked_region: {
        x: payload.x,
        y: payload.y,
        region_id: payload.region_id,
        region_label: payload.region_label,
        item_id: payload.item_id,
        link_id: payload.link_id,
        action: payload.action,
        continuation: payload.continuation
      },
      clicked_link: clickedLink,
      clicked_link_content_source: linkedMarkdownMeta,
      page: session.page,
      theme_guidance: session.theme_guidance || {},
      theme_prompt: ensureFontSizeRule(rawText(payload.theme_prompt) || session.theme_prompt || Prompts.DEFAULT_THEME_PROMPT),
      txt2img_language: {
        default_language: "English",
        instruction: TXT2IMG_LANGUAGE_RULE
      },
      text_density: {
        instruction: TEXT_DENSITY_RULE
      },
      continuation: {
        more_cta_persistent: true,
        more_request: moreRequest,
        more_cta_label: "More",
        more_cta_position: "small bottom-right button, x 84%-96%, y 84%-90%",
        instruction: moreRequest
          ? "Generate a denser, more text-rich version of the current generated view. Add more source-grounded detail about the current topic and visible cards; compare against generated_prompt_history and avoid repeating the same claims, labels, framing, or wording."
          : "Use More only when the clicked image region is the More CTA."
      },
      current_context_id: currentContext.id,
      current_generated_context: summarizeContext(currentContext, true),
      focus_path: contextPath(session, currentContext.id).map((context) => summarizeContext(context, false)),
      generated_prompt_history: generatedPromptHistory(session, currentContext.id),
      content_coverage: contentCoverageSummary(session, currentContext, moreRequest),
      infographic_items: currentContext.items || session.infographic?.items || [],
      links: (session.links || []).slice(0, MAX_LINKS),
      grounding: { reserved: true, enabled: false, instruction: "Return grounding_status disabled. Do not verify yet." },
      source_markdown: truncate(session.markdown || "", MAX_MARKDOWN_CHARS),
      linked_page_markdown: truncate(linkedMarkdown || "", MAX_LINK_CONTENT_CHARS)
    }, null, 2);
  }

  function modelResponsePayload(settings, image) {
    return {
      llm: settings.llm.model,
      llm_provider: settings.llm.provider,
      txt2img_provider: cleanText(image.provider),
      txt2img_model: cleanText(image.model),
      txt2img: cleanText(image.model)
    };
  }

  function sessionKey(sessionId) {
    return `genternetRuntimeSession:${sessionId}`;
  }

  async function saveSession(session) {
    memorySessions.set(session.id, session);
    if (globalThis.chrome?.storage?.session) {
      await chrome.storage.session.set({ [sessionKey(session.id)]: session });
    }
  }

  async function loadSession(sessionId) {
    if (memorySessions.has(sessionId)) {
      return memorySessions.get(sessionId);
    }
    if (globalThis.chrome?.storage?.session) {
      const stored = await chrome.storage.session.get(sessionKey(sessionId));
      const session = stored[sessionKey(sessionId)];
      if (session) {
        memorySessions.set(sessionId, session);
        return session;
      }
    }
    return null;
  }

  async function resolveMarkdown(payload, links) {
    let [markdown, meta] = payloadRenderedMarkdown(payload);
    if (!markdown) {
      [markdown, meta] = await fetchUrlMarkdown(cleanText(payload.url));
    }
    if (!markdown) {
      const fallbackMeta = meta;
      markdown = buildFallbackMarkdown(payload, links);
      meta = { source: "extension_visible_text", fallback_from: fallbackMeta, chars: markdown.length };
    }
    if (!markdown) {
      throw new Error("No page content available for visualization.");
    }
    return [markdown, meta];
  }

  async function handleVisualize(payload, settingsValue) {
    const settings = Shared.normalizeSettings(settingsValue);
    if (!Shared.hasCompleteSettings(settings)) {
      throw new Error("Save OpenAI-compatible LLM and image provider settings first.");
    }
    const links = normalizeLinks(payload.links);
    const pageUrl = cleanText(payload.url);
    const [markdown, markdownMeta] = await resolveMarkdown(payload, links);
    const infographic = attachPrimaryChildLink(
      normalizeInfographicLinks(
        await LLM.generateJson({
          settings: settings.llm,
          systemInstruction: Prompts.INFOGRAPHIC_SYSTEM,
          userText: buildVisualizeUserText(payload, markdown, links, markdownMeta),
          schema: Schemas.infographic
        }),
        links
      ),
      links,
      pageUrl
    );
    const rawImagePrompt = rawText(infographic.image_prompt);
    if (!rawImagePrompt) {
      throw new Error("LLM did not return image_prompt.");
    }
    const imagePrompt = finalizeImagePrompt(rawImagePrompt);
    const image = await Images.generateImage(imagePrompt, settings.image);
    const sessionId = id();
    const session = {
      id: sessionId,
      created_at: utcNow(),
      page: {
        title: cleanText(payload.title),
        url: pageUrl,
        domain: (() => { try { return new URL(pageUrl).host; } catch { return ""; } })()
      },
      markdown,
      markdown_meta: markdownMeta,
      theme_guidance: normalizeThemeGuidance(payload.theme_guidance),
      theme_prompt: ensureFontSizeRule(rawText(payload.theme_prompt) || Prompts.DEFAULT_THEME_PROMPT),
      more_cta_persistent: true,
      links,
      infographic,
      image_config: { provider: settings.image.provider, model: settings.image.model, baseUrl: settings.image.baseUrl },
      contexts: {},
      grounding: GROUNDING
    };
    const rootContext = createGeneratedContext(session, {
      parent_id: null,
      kind: "overview",
      title: infographic.theme || "Page overview",
      selected_topic: infographic.theme || "Page overview",
      selected_context: "Initial whole-page infographic overview.",
      image_prompt: imagePrompt,
      items: infographic.items || []
    });
    await saveSession(session);
    return {
      session_id: sessionId,
      context_id: rootContext.id,
      image_prompt: imagePrompt,
      image_url: image.output_url,
      image_data_url: image.image_data_url,
      hotzones: buildHotzones(infographic.items || [], links),
      items: infographic.items || [],
      links,
      theme: infographic.theme,
      models: modelResponsePayload(settings, image),
      markdown_meta: markdownMeta,
      grounding: GROUNDING
    };
  }

  async function handleFocus(payload, settingsValue) {
    const settings = Shared.normalizeSettings(settingsValue);
    const sessionId = cleanText(payload.session_id);
    const session = await loadSession(sessionId);
    if (!session) {
      throw new Error("Unknown or expired session_id.");
    }
    const parentContext = getSessionContext(session, cleanText(payload.context_id));
    const moreRequest = isMoreRequest(payload);
    const clickedLink = moreRequest ? null : resolveClickedLink(payload, session, parentContext);
    const [linkedMarkdown, linkedMarkdownMeta] = await fetchLinkContent(clickedLink, session.page?.url || "");
    const focus = validateFocusReferenceLink(
      await LLM.generateJson({
        settings: settings.llm,
        systemInstruction: Prompts.FOCUS_SYSTEM,
        userText: buildFocusUserText(payload, session, clickedLink, linkedMarkdown, linkedMarkdownMeta),
        schema: Schemas.focus,
        imageDataUrl: typeof payload.crop_data_url === "string" ? payload.crop_data_url : ""
      }),
      session.links || []
    );
    if (rawText(focus.image_prompt) && focus.action !== "regenerate_infographic") {
      focus.action = "regenerate_infographic";
    }
    if (clickedLink) {
      focus.link_id = clickedLink.id;
      focus.link_url = clickedLink.href;
      focus.link_text = focus.link_text || clickedLink.text || clickedLink.href;
      if (linkedMarkdown && !rawText(focus.image_prompt)) {
        focus.action = "regenerate_infographic";
        focus.selected_topic = focus.selected_topic || clickedLink.text || "Linked page drill-down";
        focus.selected_context = focus.selected_context || "The clicked image region maps to a real source link.";
        focus.image_prompt = linkedFallbackPrompt(clickedLink, linkedMarkdown);
        focus.reason = focus.reason || "Generated from clicked source link content.";
      }
    }
    if (!rawText(focus.image_prompt) && session.markdown) {
      focus.action = "regenerate_infographic";
      if (moreRequest) {
        focus.selected_topic = focus.selected_topic || parentContext.selected_topic || "More detail";
        focus.selected_context = focus.selected_context || "The More CTA requests more source-grounded detail about the current generated view.";
        focus.image_prompt = moreFallbackPrompt(payload, session, parentContext, focus);
        focus.reason = focus.reason || "Generated a more detailed current-view infographic.";
      } else {
        focus.selected_topic = focus.selected_topic || cleanText(payload.region_label) || parentContext.selected_topic || "Selected region";
        focus.selected_context = focus.selected_context || "The selected region is elaborated from the original same-page context.";
        focus.image_prompt = samePageFallbackPrompt(payload, session, parentContext, focus);
        focus.reason = focus.reason || "Generated from same-page article context.";
      }
    }
    focus.grounding_status = "disabled";
    const response = {
      session_id: sessionId,
      action: focus.action || "none",
      selected_topic: focus.selected_topic,
      selected_context: focus.selected_context,
      reason: focus.reason,
      link_id: focus.link_id,
      link_url: focus.link_url,
      link_text: focus.link_text,
      linked_page: linkedMarkdownMeta,
      grounding: GROUNDING,
      crop_received: typeof payload.crop_data_url === "string" && payload.crop_data_url.startsWith("data:")
    };
    if (response.action === "regenerate_infographic") {
      const rawFocusPrompt = rawText(focus.image_prompt);
      if (!rawFocusPrompt) {
        response.action = "none";
        response.reason = "Focus agent did not provide a regeneration prompt.";
        return response;
      }
      const prompt = finalizeImagePrompt(rawFocusPrompt);
      const image = await Images.generateImage(prompt, settings.image);
      const newContext = createGeneratedContext(session, {
        parent_id: parentContext.id,
        kind: moreRequest ? "more" : "focus",
        title: focus.selected_topic || "Focused infographic",
        selected_topic: focus.selected_topic || "Focused infographic",
        selected_context: focus.selected_context || "",
        image_prompt: prompt,
        items: [],
        link_id: focus.link_id,
        link_url: focus.link_url,
        link_text: focus.link_text
      });
      await saveSession(session);
      response.context_id = newContext.id;
      response.parent_context_id = newContext.parent_id;
      response.context_depth = newContext.depth;
      response.image_prompt = prompt;
      response.image_url = image.output_url;
      response.image_data_url = image.image_data_url;
      response.hotzones = buildHotzones([], session.links || []);
      response.models = modelResponsePayload(settings, image);
    }
    return response;
  }

  async function handleHarnessPost(path, payload, settings) {
    if (path === "/api/visualize") {
      return handleVisualize(payload || {}, settings || {});
    }
    if (path === "/api/focus") {
      return handleFocus(payload || {}, settings || {});
    }
    throw new Error("Unsupported runtime endpoint.");
  }

  const api = {
    handleHarnessPost,
    handleVisualize,
    handleFocus,
    buildHotzones,
    normalizeLinks,
    normalizeThemeGuidance,
    buildVisualizeUserText,
    buildFocusUserText,
    memorySessions
  };
  globalThis.GenternetRuntime = api;
  if (typeof module !== "undefined") {
    module.exports = api;
  }
})();
