(() => {
  const Shared = globalThis.GenternetShared || (typeof require !== "undefined" ? require("./shared.js") : null);

  function nowSeconds(started) {
    return Math.round((performance.now() - started) / 100) / 10;
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function requestJson(url, { method = "GET", headers = {}, body, timeoutMs = 180000 } = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller.signal
      });
      const json = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(json?.error?.message || json?.detail || json?.error || `HTTP ${response.status} from ${url}`);
      }
      return json;
    } finally {
      clearTimeout(timer);
    }
  }

  function firstUri(value) {
    if (typeof value === "string" && /^https?:\/\//.test(value)) {
      return value;
    }
    if (Array.isArray(value)) {
      for (const item of value) {
        const found = firstUri(item);
        if (found) {
          return found;
        }
      }
    }
    if (value && typeof value === "object") {
      for (const item of Object.values(value)) {
        const found = firstUri(item);
        if (found) {
          return found;
        }
      }
    }
    return "";
  }

  function firstImageUrl(value) {
    if (value && typeof value === "object") {
      if (Array.isArray(value.images)) {
        for (const image of value.images) {
          const found = firstUri(image);
          if (found) {
            return found;
          }
        }
      }
      if (Array.isArray(value.data)) {
        for (const item of value.data) {
          const found = firstUri(item);
          if (found) {
            return found;
          }
        }
      }
    }
    return firstUri(value);
  }

  function firstB64Json(value) {
    if (!value) {
      return "";
    }
    if (typeof value === "string") {
      const match = value.match(/^data:image\/[a-z0-9.+-]+;base64,(.+)$/i);
      return match ? match[1] : "";
    }
    if (Array.isArray(value)) {
      for (const item of value) {
        const found = firstB64Json(item);
        if (found) {
          return found;
        }
      }
    }
    if (typeof value === "object") {
      if (typeof value.b64_json === "string" && value.b64_json) {
        return value.b64_json;
      }
      if (typeof value.base64 === "string" && value.base64) {
        return value.base64;
      }
      if (typeof value.image_base64 === "string" && value.image_base64) {
        return value.image_base64;
      }
      for (const item of Object.values(value)) {
        const found = firstB64Json(item);
        if (found) {
          return found;
        }
      }
    }
    return "";
  }

  function arrayBufferToBase64(buffer) {
    const bytes = new Uint8Array(buffer);
    let binary = "";
    const chunkSize = 0x8000;
    for (let index = 0; index < bytes.length; index += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(index, index + chunkSize));
    }
    return btoa(binary);
  }

  async function dataUrlFromImageUrl(url, { token = "", contentType = "" } = {}) {
    const headers = {};
    if (token && new URL(url).hostname.includes("replicate")) {
      headers.Authorization = `Bearer ${token}`;
    }
    const response = await fetch(url, { headers });
    if (!response.ok) {
      throw new Error(`Image download failed with HTTP ${response.status}`);
    }
    const mime = (response.headers.get("content-type") || contentType || "image/jpeg").split(";", 1)[0];
    const buffer = await response.arrayBuffer();
    return `data:${mime};base64,${arrayBufferToBase64(buffer)}`;
  }

  function seedValue() {
    return undefined;
  }

  function replicateInput(model, prompt) {
    const modelId = String(model || "").split(":", 1)[0];
    const payload = { prompt, aspect_ratio: "4:3" };
    if (modelId !== "xai/grok-imagine-image") {
      payload.num_outputs = 1;
      payload.output_format = "jpg";
      payload.output_quality = 90;
    }
    const seed = seedValue();
    if (seed !== undefined) {
      payload.seed = seed;
    }
    return payload;
  }

  function falInput(model, prompt) {
    let payload;
    if (model === "fal-ai/qwen-image-2/text-to-image") {
      payload = { prompt, image_size: "landscape_4_3", enable_prompt_expansion: false, output_format: "jpeg", num_images: 1 };
    } else if (model === "fal-ai/qwen-image-2512") {
      payload = { prompt, image_size: "landscape_4_3", output_format: "jpeg", acceleration: "high", num_images: 1, num_inference_steps: 24, guidance_scale: 4 };
    } else if (model === "fal-ai/ideogram/v3") {
      payload = { prompt, image_size: "landscape_4_3", rendering_speed: "TURBO", style: "DESIGN", expand_prompt: false, num_images: 1 };
    } else if (model === "fal-ai/nano-banana-pro") {
      payload = { prompt, aspect_ratio: "4:3", resolution: "1K", output_format: "jpeg", num_images: 1, limit_generations: true, enable_web_search: false };
    } else if (model === "fal-ai/flux-pro/kontext/text-to-image") {
      payload = { prompt, aspect_ratio: "4:3", guidance_scale: 3.5, enhance_prompt: false, num_images: 1, safety_tolerance: "2", output_format: "jpeg" };
    } else {
      payload = { prompt, image_size: "landscape_4_3", num_images: 1 };
    }
    const seed = seedValue();
    if (seed !== undefined) {
      payload.seed = seed;
    }
    return payload;
  }

  function requireImageSettings(settings) {
    const image = Shared.normalizeImageSettings(settings);
    if (!image.provider || !image.model || !image.baseUrl) {
      throw new Error("Image provider, base URL, and model are required.");
    }
    if (Shared.requiresApiKey(image) && !image.apiKey) {
      throw new Error(`${image.provider} API key is required for this base URL.`);
    }
    return image;
  }

  async function generateXai(prompt, settings) {
    const image = requireImageSettings(settings);
    const started = performance.now();
    const response = await requestJson(`${Shared.trimSlash(image.baseUrl)}/images/generations`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${image.apiKey}`
      },
      body: { model: image.model, prompt, response_format: "b64_json" }
    });
    const b64 = firstB64Json(response.data);
    const outputUrl = firstImageUrl(response.data);
    if (!b64 && !outputUrl) {
      throw new Error("xAI returned no image payload.");
    }
    const mime = response?.data?.[0]?.mime_type || "image/jpeg";
    const dataUrl = b64 ? `data:${mime};base64,${b64}` : await dataUrlFromImageUrl(outputUrl, { contentType: mime });
    return {
      prediction_id: null,
      output_url: outputUrl || null,
      image_data_url: dataUrl,
      status: "succeeded",
      seconds: nowSeconds(started),
      model: image.model,
      provider: "xai",
      output: response
    };
  }

  async function generateOpenAiImages(prompt, settings) {
    const image = requireImageSettings(settings);
    const started = performance.now();
    const response = await requestJson(`${Shared.trimSlash(image.baseUrl)}/images/generations`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: image.apiKey ? `Bearer ${image.apiKey}` : ""
      },
      body: { model: image.model, prompt, size: "1536x1024" }
    });
    const b64 = firstB64Json(response.data);
    const outputUrl = firstImageUrl(response.data);
    const dataUrl = b64 ? `data:image/png;base64,${b64}` : await dataUrlFromImageUrl(outputUrl);
    return {
      prediction_id: null,
      output_url: outputUrl || null,
      image_data_url: dataUrl,
      status: "succeeded",
      seconds: nowSeconds(started),
      model: image.model,
      provider: "openai-images",
      output: response
    };
  }

  async function generateReplicate(prompt, settings) {
    const image = requireImageSettings(settings);
    const started = performance.now();
    let prediction = await requestJson(`${Shared.trimSlash(image.baseUrl)}/predictions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${image.apiKey}`,
        Prefer: "wait=60"
      },
      body: {
        version: image.model,
        input: replicateInput(image.model, prompt)
      }
    });
    while (!["succeeded", "failed", "canceled"].includes(prediction.status)) {
      const getUrl = prediction?.urls?.get;
      if (!getUrl) {
        break;
      }
      await sleep(1500);
      prediction = await requestJson(getUrl, {
        headers: { Authorization: `Bearer ${image.apiKey}` }
      });
    }
    if (prediction.status !== "succeeded") {
      throw new Error(`Replicate prediction failed: ${prediction.error || prediction.status}`);
    }
    const outputUrl = firstUri(prediction.output);
    if (!outputUrl) {
      throw new Error("Replicate returned no image URL.");
    }
    const dataUrl = await dataUrlFromImageUrl(outputUrl, { token: image.apiKey });
    return {
      prediction_id: prediction.id,
      output_url: outputUrl,
      image_data_url: dataUrl,
      status: prediction.status,
      seconds: nowSeconds(started),
      model: image.model,
      provider: "replicate",
      output: prediction
    };
  }

  async function generateFal(prompt, settings) {
    const image = requireImageSettings(settings);
    const started = performance.now();
    const headers = {
      "Content-Type": "application/json",
      Authorization: `Key ${image.apiKey}`
    };
    const submitted = await requestJson(`${Shared.trimSlash(image.baseUrl)}/${image.model}`, {
      method: "POST",
      headers,
      body: falInput(image.model, prompt)
    });
    const requestId = submitted.request_id;
    const statusUrl = submitted.status_url;
    const responseUrl = submitted.response_url;
    if (!requestId || !statusUrl || !responseUrl) {
      throw new Error("fal queue response did not include request URLs.");
    }
    let status = submitted.status || "SUBMITTED";
    const deadline = Date.now() + 180000;
    while (status !== "COMPLETED" && Date.now() < deadline) {
      await sleep(1500);
      const statusResponse = await requestJson(statusUrl, { headers });
      status = statusResponse.status || status;
      if (["FAILED", "CANCELLED"].includes(status)) {
        throw new Error(`fal generation failed: ${JSON.stringify(statusResponse)}`);
      }
    }
    if (status !== "COMPLETED") {
      throw new Error(`fal generation timed out; request_id=${requestId}; status=${status}`);
    }
    const final = await requestJson(responseUrl, { headers });
    const outputUrl = firstImageUrl(final);
    if (!outputUrl) {
      throw new Error("fal returned no image URL.");
    }
    const dataUrl = await dataUrlFromImageUrl(outputUrl);
    return {
      prediction_id: requestId,
      output_url: outputUrl,
      image_data_url: dataUrl,
      status: "succeeded",
      seconds: nowSeconds(started),
      model: image.model,
      provider: "fal",
      output: final,
      metrics: typeof final.timings === "object" ? final.timings : {}
    };
  }

  async function generateImage(prompt, settings) {
    const image = requireImageSettings(settings);
    if (image.provider === "xai") {
      return generateXai(prompt, image);
    }
    if (image.provider === "fal") {
      return generateFal(prompt, image);
    }
    if (image.provider === "openai-images") {
      return generateOpenAiImages(prompt, image);
    }
    return generateReplicate(prompt, image);
  }

  const api = {
    buildFalInput: falInput,
    buildReplicateInput: replicateInput,
    firstB64Json,
    firstImageUrl,
    generateImage,
    dataUrlFromImageUrl,
    requireImageSettings
  };
  globalThis.GenternetImages = api;
  if (typeof module !== "undefined") {
    module.exports = api;
  }
})();
