(() => {
  const DEFAULT_LLM = {
    provider: "openai-compatible",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
    apiKey: "",
    model: "gemini-3.1-flash-lite-preview",
    supportsJsonSchema: true,
    supportsVision: true
  };
  const DEFAULT_IMAGE_MODELS = {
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
  const IMAGE_PROVIDERS = new Set(Object.keys(DEFAULT_IMAGE_MODELS));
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

  function text(value) {
    return String(value ?? "").trim();
  }

  function bool(value, fallback = false) {
    if (value === undefined || value === null || value === "") {
      return fallback;
    }
    if (typeof value === "boolean") {
      return value;
    }
    return ["1", "true", "yes", "on"].includes(String(value).trim().toLowerCase());
  }

  function trimSlash(value) {
    return text(value).replace(/\/+$/, "");
  }

  function safeDecodePathSegment(value) {
    try {
      return decodeURIComponent(value);
    } catch {
      return value;
    }
  }

  function formatAddressPathSegment(value) {
    const segment = safeDecodePathSegment(String(value || "")).replace(/\s+/g, "-");
    return segment.length > 42 ? `${segment.slice(0, 39)}...` : segment;
  }

  function formatAddressDomainLabel(value) {
    try {
      const parsed = new URL(value);
      const host = parsed.hostname || parsed.protocol.replace(":", "") || "current page";
      const segments = parsed.pathname.split("/").filter(Boolean);
      if (segments.length === 0) {
        return host;
      }
      const lastSegment = formatAddressPathSegment(segments[segments.length - 1]);
      if (!lastSegment) {
        return host;
      }
      return segments.length === 1 ? `${host}/${lastSegment}` : `${host}/.../${lastSegment}`;
    } catch {
      return "current page";
    }
  }

  function isLocalBaseUrl(value) {
    try {
      const parsed = new URL(value);
      return ["localhost", "127.0.0.1", "::1"].includes(parsed.hostname) || parsed.hostname.endsWith(".local");
    } catch {
      return false;
    }
  }

  function normalizeTheme(value) {
    const theme = value && typeof value === "object" ? value : {};
    const rawPrompts = theme.prompts && typeof theme.prompts === "object" ? theme.prompts : {};
    const prompts = {};
    THEME_MODES.forEach((mode) => {
      prompts[mode] = text(rawPrompts[mode]);
    });
    prompts.default = prompts.default || text(theme.defaultPrompt || theme.default_prompt);
    prompts.custom = prompts.custom || text(theme.customPrompt || theme.custom_prompt);
    return {
      mode: THEME_MODES.has(theme.mode) ? theme.mode : "default",
      prompts,
      defaultPrompt: prompts.default,
      customPrompt: prompts.custom
    };
  }

  function normalizeLlmSettings(value = {}) {
    const llm = value.llm && typeof value.llm === "object" ? value.llm : {};
    const allowDirectFields = !value.image && !value.provider && !value.modelName && !value.txt2img_model && !value.image_provider;
    return {
      provider: "openai-compatible",
      baseUrl: trimSlash(llm.baseUrl || llm.base_url || value.baseUrl || value.base_url || value.llmBaseUrl || value.llm_base_url || DEFAULT_LLM.baseUrl),
      apiKey: text(llm.apiKey || llm.api_key || value.apiKey || value.api_key || value.llmApiKey || value.llm_api_key || DEFAULT_LLM.apiKey),
      model: text(llm.model || (allowDirectFields ? value.model : "") || value.llmModel || value.llm_model || DEFAULT_LLM.model),
      supportsJsonSchema: bool(
        llm.supportsJsonSchema ?? llm.supports_json_schema ?? value.supportsJsonSchema ?? value.supports_json_schema ?? value.llmSupportsJsonSchema,
        DEFAULT_LLM.supportsJsonSchema
      ),
      supportsVision: bool(llm.supportsVision ?? llm.supports_vision ?? value.supportsVision ?? value.supports_vision ?? value.llmSupportsVision, DEFAULT_LLM.supportsVision)
    };
  }

  function normalizeImageSettings(value = {}) {
    const nested = value.image && typeof value.image === "object" ? value.image : {};
    const allowDirectFields = !value.llm && !value.llmBaseUrl && !value.llm_base_url && !value.llmModel && !value.llm_model && !value.llmApiKey && !value.llm_api_key;
    const legacyProvider = value.provider || value.txt2img_provider || value.image_provider;
    const provider = IMAGE_PROVIDERS.has(nested.provider)
      ? nested.provider
      : IMAGE_PROVIDERS.has(legacyProvider)
        ? legacyProvider
        : "xai";
    const model = text(nested.model || value.model || value.modelName || value.txt2img_model || value.image_model)
      || DEFAULT_IMAGE_MODELS[provider];
    return {
      provider,
      baseUrl: trimSlash(nested.baseUrl || nested.base_url || value.imageBaseUrl || value.image_base_url || DEFAULT_IMAGE_BASE_URLS[provider]),
      apiKey: text(nested.apiKey || nested.api_key || value.imageApiKey || value.image_api_key || (allowDirectFields ? value.apiKey || value.api_key : "")),
      model
    };
  }

  function requiresApiKey(settings) {
    return !isLocalBaseUrl(settings.baseUrl);
  }

  function hasCompleteSettings(value) {
    const llm = normalizeLlmSettings(value);
    const image = normalizeImageSettings(value);
    const llmReady = Boolean(llm.baseUrl && llm.model && (!requiresApiKey(llm) || llm.apiKey));
    const imageReady = Boolean(image.provider && image.baseUrl && image.model && (!requiresApiKey(image) || image.apiKey));
    return llmReady && imageReady;
  }

  function normalizeSettings(value = {}) {
    const image = normalizeImageSettings(value);
    const llm = normalizeLlmSettings(value);
    return {
      llm,
      image,
      provider: image.provider,
      model: image.model,
      theme: normalizeTheme(value.theme),
      debugPanel: value.debugPanel === true
    };
  }

  const api = {
    DEFAULT_LLM,
    DEFAULT_IMAGE_MODELS,
    DEFAULT_IMAGE_BASE_URLS,
    IMAGE_PROVIDERS,
    THEME_MODES,
    normalizeSettings,
    normalizeTheme,
    normalizeLlmSettings,
    normalizeImageSettings,
    hasCompleteSettings,
    requiresApiKey,
    isLocalBaseUrl,
    formatAddressDomainLabel,
    text,
    bool,
    trimSlash
  };

  globalThis.GenternetShared = api;
  if (typeof module !== "undefined") {
    module.exports = api;
  }
})();
