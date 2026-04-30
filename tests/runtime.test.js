const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const ROOT = path.resolve(__dirname, "..");
const EXTENSION_ROOT = path.join(ROOT, "extension");

const shared = require("../extension/runtime/shared.js");
const schemas = require("../extension/runtime/schemas.js");
const llm = require("../extension/runtime/llm-openai-compatible.js");
const images = require("../extension/runtime/image-providers.js");
const core = require("../extension/runtime/core.js");

function walkFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(fullPath));
    } else {
      out.push(fullPath);
    }
  }
  return out;
}

function parseEnvFile(filePath) {
  if (!fs.existsSync(filePath)) {
    return {};
  }
  const env = {};
  for (const rawLine of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#") || !line.includes("=")) {
      continue;
    }
    const [key, ...rest] = line.split("=");
    env[key.trim()] = rest.join("=").trim().replace(/^['"]|['"]$/g, "");
  }
  return env;
}

test("address domain label keeps only first and last URL sections", () => {
  const label = shared.formatAddressDomainLabel("https://www.meetup.com/ai-on-the-amstel-meetup/events/314165919/rsvp/");
  assert.equal(label, "www.meetup.com/.../rsvp");
  assert.equal(label.includes("ai-on-the-amstel-meetup/events/314165919"), false);
  assert.equal(shared.formatAddressDomainLabel("https://example.com/about"), "example.com/about");
  assert.equal(shared.formatAddressDomainLabel("https://example.com/"), "example.com");
});

test("settings normalization accepts legacy flat image settings", () => {
  const normalized = shared.normalizeSettings({
    provider: "fal",
    modelName: "fal-ai/qwen-image-2/text-to-image",
    imageApiKey: "image-key",
    llm: {
      baseUrl: "http://127.0.0.1:11434/v1/",
      model: "local-model"
    }
  });
  assert.equal(normalized.image.provider, "fal");
  assert.equal(normalized.image.model, "fal-ai/qwen-image-2/text-to-image");
  assert.equal(normalized.provider, "fal");
  assert.equal(normalized.llm.baseUrl, "http://127.0.0.1:11434/v1");
  assert.equal(shared.hasCompleteSettings(normalized), true);
});

test("legacy flat image model does not become the LLM model", () => {
  const normalized = shared.normalizeSettings({
    provider: "xai",
    model: "grok-imagine-image",
    imageApiKey: "image-key",
    llmApiKey: "llm-key"
  });
  assert.equal(normalized.image.model, "grok-imagine-image");
  assert.equal(normalized.llm.model, "gemini-3.1-flash-lite-preview");
});

test("settings normalization accepts nested BYOK settings", () => {
  const normalized = shared.normalizeSettings({
    llm: {
      baseUrl: "https://api.example.com/v1",
      apiKey: "test-key",
      model: "model-a",
      supportsJsonSchema: false,
      supportsVision: false
    },
    image: {
      provider: "xai",
      baseUrl: "https://api.x.ai/v1",
      apiKey: "image-key",
      model: "grok-imagine-image"
    }
  });
  assert.equal(normalized.llm.supportsJsonSchema, false);
  assert.equal(normalized.llm.supportsVision, false);
  assert.equal(normalized.image.baseUrl, "https://api.x.ai/v1");
  assert.equal(shared.hasCompleteSettings(normalized), true);
});

test("settings normalization preserves boringcore theme mode", () => {
  const normalized = shared.normalizeSettings({
    theme: {
      mode: "boringcore",
      prompts: {
        boringcore: "Corporate-grade prompt"
      }
    }
  });
  assert.equal(normalized.theme.mode, "boringcore");
  assert.equal(normalized.theme.prompts.boringcore, "Corporate-grade prompt");
});

test("OpenAI-compatible adapter builds JSON Schema request bodies", () => {
  const body = llm.buildChatCompletionsBody({
    settings: {
      baseUrl: "https://api.openai.com/v1",
      apiKey: "test",
      model: "gpt-test",
      supportsJsonSchema: true,
      supportsVision: true
    },
    systemInstruction: "system",
    userText: "hello",
    imageDataUrl: "data:image/png;base64,AAAA",
    schema: schemas.focus
  });
  assert.equal(body.model, "gpt-test");
  assert.equal(body.response_format.type, "json_schema");
  assert.equal(body.response_format.json_schema.name, "genternet_focus");
  assert.equal(body.messages[1].content[1].type, "image_url");
});

test("OpenAI-compatible adapter falls back to json_object", () => {
  const body = llm.buildChatCompletionsBody({
    settings: {
      baseUrl: "http://localhost:1234/v1",
      model: "local-model",
      supportsJsonSchema: false,
      supportsVision: false
    },
    systemInstruction: "system",
    userText: "hello",
    schema: schemas.infographic
  });
  assert.equal(body.response_format.type, "json_object");
  assert.equal(typeof body.messages[1].content, "string");
});

test("LLM parser rejects non-JSON responses", () => {
  assert.throws(
    () => llm.parseLlmJsonResponse({ choices: [{ message: { content: "not json" } }] }),
    /non-JSON/
  );
});

test("image adapters build provider-specific payloads", () => {
  assert.equal(images.buildFalInput("fal-ai/qwen-image-2/text-to-image", "prompt").image_size, "landscape_4_3");
  assert.equal(images.buildFalInput("fal-ai/nano-banana-pro", "prompt").aspect_ratio, "4:3");
  assert.equal(images.buildReplicateInput("xai/grok-imagine-image:abc", "prompt").aspect_ratio, "4:3");
  assert.equal(images.firstB64Json({ data: [{ b64_json: "abc" }] }), "abc");
});

test("xAI image adapter requests base64 payloads", async () => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, options = {}) => {
    calls.push({ url, options });
    return {
      ok: true,
      json: async () => ({
        data: [{ b64_json: "ZmFrZQ==", mime_type: "image/jpeg" }]
      })
    };
  };
  try {
    const result = await images.generateImage("prompt", {
      provider: "xai",
      model: "grok-imagine-image",
      imageApiKey: "image-key"
    });
    assert.equal(calls.length, 1);
    assert.equal(JSON.parse(calls[0].options.body).response_format, "b64_json");
    assert.equal(result.output_url, null);
    assert.equal(result.image_data_url, "data:image/jpeg;base64,ZmFrZQ==");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("runtime appends the 18 px floor to legacy theme prompts", async () => {
  const originalLlm = globalThis.GenternetLLM.generateJson;
  const originalImage = globalThis.GenternetImages.generateImage;
  const userTexts = [];
  const imagePrompts = [];
  try {
    globalThis.GenternetLLM.generateJson = async ({ userText }) => {
      userTexts.push(userText);
      return {
        image_prompt: "Generate a 4:3 infographic about a source claim.",
        theme: "Source claim",
        notes: "",
        items: []
      };
    };
    globalThis.GenternetImages.generateImage = async (prompt) => {
      imagePrompts.push(prompt);
      return {
        prediction_id: "mock",
        output_url: "https://example.com/image.jpg",
        image_data_url: "data:image/jpeg;base64,ZmFrZQ==",
        status: "succeeded",
        seconds: 0.1,
        model: "local-image",
        provider: "xai"
      };
    };

    const settings = shared.normalizeSettings({
      llm: { baseUrl: "http://127.0.0.1:11434/v1", model: "local-llm" },
      image: { provider: "xai", baseUrl: "http://127.0.0.1:9999/v1", model: "local-image" }
    });
    await core.handleHarnessPost("/api/visualize", {
      url: "http://127.0.0.1:8777/example/",
      title: "Example",
      markdown: "# Example\n\nThe source claim is factual.",
      links: [],
      theme_prompt: "Old saved custom theme without the new readability floor."
    }, settings);

    assert.equal(userTexts.length, 1);
    assert.match(userTexts[0], /Text smaller than 18 px is forbidden/);
    const userPayload = JSON.parse(userTexts[0]);
    assert.equal(userPayload.txt2img_language.default_language, "English");
    assert.match(userPayload.txt2img_language.instruction, /English by default/);
    assert.match(userPayload.text_density.instruction, /Increase information density/);
    assert.match(userPayload.text_density.instruction, /fewer, richer panels/);
    assert.equal(imagePrompts.length, 1);
    assert.match(imagePrompts[0], /English by default/);
    assert.match(imagePrompts[0], /Increase information density/);
  } finally {
    globalThis.GenternetLLM.generateJson = originalLlm;
    globalThis.GenternetImages.generateImage = originalImage;
  }
});

test("More CTA is persistent and requests current-render detail", async () => {
  const originalLlm = globalThis.GenternetLLM.generateJson;
  const originalImage = globalThis.GenternetImages.generateImage;
  const calls = [];
  try {
    globalThis.GenternetLLM.generateJson = async ({ schema, userText }) => {
      calls.push({ schema: schema.name, userText: JSON.parse(userText) });
      if (schema.name === "genternet_infographic") {
        return {
          image_prompt: "Generate a 4:3 infographic with a bottom-right More CTA.",
          theme: "Short page",
          notes: "",
          items: [
            {
              id: "item_01",
              rank: 1,
              role: "hero",
              label: "Opening",
              headline: "The opening section matters",
              importance_score: 90,
              importance_reason: "It is the first high-signal section.",
              source_evidence: "Section 1 describes the initial claim.",
              source_link_ids: []
            }
          ]
        };
      }
      return {
        action: "regenerate_infographic",
        selected_topic: "More detail",
        selected_context: "The More CTA asked for more detail about the current render.",
        link_url: "",
        link_text: "",
        link_id: "",
        image_prompt: "Generate a more detailed current-render infographic.",
        reason: "",
        grounding_status: "disabled"
      };
    };
    globalThis.GenternetImages.generateImage = async (prompt, settings) => ({
      prediction_id: "mock",
      output_url: "https://example.com/image.jpg",
      image_data_url: `data:image/jpeg;base64,${Buffer.from(prompt).toString("base64")}`,
      status: "succeeded",
      seconds: 0.1,
      model: settings.model,
      provider: settings.provider
    });

    const settings = shared.normalizeSettings({
      llm: { baseUrl: "http://127.0.0.1:11434/v1", model: "local-llm" },
      image: { provider: "xai", baseUrl: "http://127.0.0.1:9999/v1", model: "local-image" }
    });
    const overview = await core.handleHarnessPost("/api/visualize", {
      url: "http://127.0.0.1:8777/short-page/",
      title: "Short page",
      markdown: "# Short page\n\nThe source claim has a mechanism, consequence, and evidence marker.",
      links: []
    }, settings);
    assert.ok(overview.hotzones.some((zone) => zone.id === "more_cta"));
    assert.equal(calls[0].userText.continuation.more_cta_persistent, true);
    assert.match(calls[0].userText.continuation.instruction, /current render/);

    const focus = await core.handleHarnessPost("/api/focus", {
      session_id: overview.session_id,
      context_id: overview.context_id,
      x: 0.86,
      y: 0.88,
      region_id: "more_cta",
      region_label: "More",
      action: "same_page_more",
      continuation: "same_page_more",
      crop_data_url: "data:image/png;base64,AAAA"
    }, settings);
    assert.equal(focus.action, "regenerate_infographic");
    assert.ok(focus.hotzones.some((zone) => zone.id === "more_cta"));
    assert.equal(calls[1].userText.interaction_mode, "same_page_more");
    assert.equal(calls[1].userText.txt2img_language.default_language, "English");
    assert.match(calls[1].userText.txt2img_language.instruction, /English by default/);
    assert.match(calls[1].userText.text_density.instruction, /Increase information density/);
    assert.equal(calls[1].userText.continuation.more_request, true);
    assert.match(calls[1].userText.continuation.instruction, /current generated view/);
    assert.match(calls[1].userText.continuation.instruction, /generated_prompt_history/);
    assert.equal(calls[1].userText.generated_prompt_history.length, 1);
    assert.match(calls[1].userText.generated_prompt_history[0].image_prompt, /bottom-right More CTA/);
    assert.equal(calls[1].userText.content_coverage.prompt_count, 1);
    assert.doesNotMatch(calls[1].userText.continuation.instruction, /fresh same-page source material/i);

    const secondFocus = await core.handleHarnessPost("/api/focus", {
      session_id: overview.session_id,
      context_id: focus.context_id,
      x: 0.88,
      y: 0.87,
      region_id: "more_cta",
      region_label: "More",
      action: "same_page_more",
      continuation: "same_page_more",
      crop_data_url: "data:image/png;base64,BBBB"
    }, settings);
    assert.equal(secondFocus.action, "regenerate_infographic");
    assert.equal(calls[2].userText.interaction_mode, "same_page_more");
    assert.equal(calls[2].userText.generated_prompt_history.length, 2);
    assert.match(calls[2].userText.generated_prompt_history[0].image_prompt, /bottom-right More CTA/);
    assert.match(calls[2].userText.generated_prompt_history[1].image_prompt, /more detailed current-render/);
    assert.match(calls[2].userText.content_coverage.instruction, /Avoid repeating/);
  } finally {
    globalThis.GenternetLLM.generateJson = originalLlm;
    globalThis.GenternetImages.generateImage = originalImage;
  }
});

test("extension runtime visualize and focus pipeline works with mocked providers", async () => {
  const originalLlm = globalThis.GenternetLLM.generateJson;
  const originalImage = globalThis.GenternetImages.generateImage;
  try {
    globalThis.GenternetLLM.generateJson = async ({ schema }) => {
      if (schema.name === "genternet_infographic") {
        return {
          image_prompt: "Generate a 4:3 infographic about a recovery key.",
          theme: "Recovery key",
          notes: "",
          items: [
            {
              id: "item_01",
              rank: 1,
              role: "hero",
              label: "Recovery",
              headline: "Recovery key matters",
              importance_score: 90,
              importance_reason: "It controls account recovery.",
              source_evidence: "The page says recovery is intentionally delayed.",
              source_link_ids: ["lnk_001_child"]
            }
          ]
        };
      }
      return {
        action: "regenerate_infographic",
        selected_topic: "Recovery delay",
        selected_context: "The user selected the recovery card.",
        link_url: "",
        link_text: "",
        link_id: "",
        image_prompt: "Generate a focused 4:3 infographic about recovery delay.",
        reason: "",
        grounding_status: "disabled"
      };
    };
    globalThis.GenternetImages.generateImage = async (prompt, settings) => ({
      prediction_id: "mock",
      output_url: "https://example.com/image.jpg",
      image_data_url: `data:image/jpeg;base64,${Buffer.from(prompt).toString("base64")}`,
      status: "succeeded",
      seconds: 0.1,
      model: settings.model,
      provider: settings.provider
    });

    const settings = shared.normalizeSettings({
      llm: { baseUrl: "http://127.0.0.1:11434/v1", model: "local-llm" },
      image: { provider: "xai", baseUrl: "http://127.0.0.1:9999/v1", model: "local-image" }
    });
    const overview = await core.handleHarnessPost("/api/visualize", {
      url: "http://127.0.0.1:8777/topics/security/identity-wallet/",
      title: "Identity wallet",
      markdown: "# Identity wallet\n\nRecovery is intentionally delayed.",
      links: [
        {
          id: "lnk_001_child",
          href: "http://127.0.0.1:8777/topics/security/identity-wallet/recovery/",
          text: "Open recovery details"
        }
      ],
      theme_guidance: { color_scheme: "light" }
    }, settings);
    assert.ok(overview.session_id);
    assert.ok(overview.context_id);
    assert.match(overview.image_data_url, /^data:image\/jpeg;base64,/);
    assert.equal(overview.hotzones[0].link_id, "lnk_001_child");

    const focus = await core.handleHarnessPost("/api/focus", {
      session_id: overview.session_id,
      context_id: overview.context_id,
      region_id: "hero",
      region_label: "main idea",
      crop_data_url: "data:image/png;base64,AAAA"
    }, settings);
    assert.equal(focus.action, "regenerate_infographic");
    assert.ok(focus.context_id);
    assert.match(focus.image_data_url, /^data:image\/jpeg;base64,/);
  } finally {
    globalThis.GenternetLLM.generateJson = originalLlm;
    globalThis.GenternetImages.generateImage = originalImage;
  }
});

test("extension package excludes Python and eval artifacts", () => {
  const files = walkFiles(EXTENSION_ROOT).map((file) => path.relative(EXTENSION_ROOT, file));
  assert.deepEqual(files.filter((file) => path.basename(file) === ".DS_Store"), []);
  assert.deepEqual(files.filter((file) => file.endsWith(".py")), []);
  assert.deepEqual(files.filter((file) => /(^|\/)(txt2img|runs|data)(\/|$)/.test(file)), []);
  assert.deepEqual(files.filter((file) => /rank\.html$/.test(file)), []);
});

test("content script does not force-open the selected-region debug panel", () => {
  const content = fs.readFileSync(path.join(EXTENSION_ROOT, "content.js"), "utf8");
  assert.doesNotMatch(content, /state\.panelEl\.hidden\s*=\s*false/);
  assert.match(content, /state\.panelEl\.hidden\s*=\s*!enabled/);
});

test("content script lets Escape cancel active image-region drag selection", () => {
  const content = fs.readFileSync(path.join(EXTENSION_ROOT, "content.js"), "utf8");
  assert.match(content, /document\.addEventListener\("keydown", onDocumentKeyDown, true\)/);
  assert.match(content, /document\.removeEventListener\("keydown", onDocumentKeyDown, true\)/);
  assert.match(content, /function onDocumentKeyDown\(event\)[\s\S]*event\.key !== "Escape"[\s\S]*cancelImageRegionSelection\(\{ updateStatus: true \}\)/);
  assert.match(content, /function onImagePointerCancel\(event\)[\s\S]*cancelImageRegionSelection\(\)/);
});

test("env policy keeps real keys ignored and examples visible", () => {
  const ignore = fs.readFileSync(path.join(ROOT, ".gitignore"), "utf8");
  assert.match(ignore, /^\.DS_Store$/m);
  assert.match(ignore, /^\.env$/m);
  assert.match(ignore, /^\.env\.\*$/m);
  assert.match(ignore, /^!\.env\.example$/m);
  const envExample = fs.readFileSync(path.join(ROOT, ".env.example"), "utf8");
  assert.match(envExample, /^OPENAI_COMPAT_API_KEY=$/m);
  assert.match(envExample, /^OPENAI_COMPAT_BASE_URL=https:\/\/generativelanguage\.googleapis\.com\/v1beta\/openai$/m);
  assert.match(envExample, /^OPENAI_COMPAT_MODEL=gemini-3\.1-flash-lite-preview$/m);
});

test("live smoke settings can be assembled from .env without exposing values", { skip: process.env.GENTERNET_LIVE_SMOKE !== "1" }, () => {
  const env = { ...parseEnvFile(path.join(ROOT, ".env")), ...process.env };
  assert.ok(env.OPENAI_COMPAT_BASE_URL || env.OPENAI_BASE_URL);
  assert.ok(env.OPENAI_COMPAT_MODEL || env.OPENAI_MODEL);
  assert.ok(env.OPENAI_COMPAT_API_KEY || env.OPENAI_API_KEY);
});
