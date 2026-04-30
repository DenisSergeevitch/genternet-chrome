(() => {
  const Shared = globalThis.GenternetShared || (typeof require !== "undefined" ? require("./shared.js") : null);

  function endpoint(baseUrl) {
    return `${Shared.trimSlash(baseUrl)}/chat/completions`;
  }

  function textFromMessageContent(content) {
    if (typeof content === "string") {
      return content;
    }
    if (Array.isArray(content)) {
      return content.map((part) => (typeof part?.text === "string" ? part.text : "")).join("");
    }
    return "";
  }

  function stripJsonFence(value) {
    const text = String(value || "").trim();
    const match = text.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
    return match ? match[1].trim() : text;
  }

  function parseLlmJsonResponse(response) {
    const message = response?.choices?.[0]?.message;
    const raw = textFromMessageContent(message?.content);
    if (!raw) {
      throw new Error("LLM returned an empty response.");
    }
    try {
      const parsed = JSON.parse(stripJsonFence(raw));
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new Error("LLM JSON response was not an object.");
      }
      return parsed;
    } catch (error) {
      throw new Error(`LLM returned non-JSON text: ${raw.slice(0, 500)}`);
    }
  }

  function buildUserContent({ userText, imageDataUrl, supportsVision }) {
    if (!imageDataUrl || !supportsVision) {
      return userText;
    }
    return [
      { type: "text", text: userText },
      { type: "image_url", image_url: { url: imageDataUrl } }
    ];
  }

  function buildChatCompletionsBody({
    settings,
    systemInstruction,
    userText,
    schema,
    imageDataUrl = ""
  }) {
    const llm = Shared.normalizeLlmSettings(settings);
    if (!llm.baseUrl || !llm.model) {
      throw new Error("OpenAI-compatible LLM base URL and model are required.");
    }
    if (Shared.requiresApiKey(llm) && !llm.apiKey) {
      throw new Error("OpenAI-compatible LLM API key is required for this base URL.");
    }
    const body = {
      model: llm.model,
      messages: [
        { role: "system", content: systemInstruction },
        {
          role: "user",
          content: buildUserContent({
            userText,
            imageDataUrl,
            supportsVision: llm.supportsVision
          })
        }
      ]
    };
    if (llm.supportsJsonSchema && schema) {
      body.response_format = {
        type: "json_schema",
        json_schema: {
          name: schema.name,
          strict: true,
          schema: schema.schema
        }
      };
    } else {
      body.response_format = { type: "json_object" };
      body.messages[0].content += "\n\nReturn one valid JSON object only. No Markdown fences or commentary.";
    }
    return body;
  }

  async function requestJson(url, { method = "GET", headers = {}, body } = {}) {
    const response = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body)
    });
    const json = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(json?.error?.message || json?.error || `LLM request failed with HTTP ${response.status}`);
    }
    return json;
  }

  function assertRequired(value, required, label) {
    for (const key of required) {
      if (value[key] === undefined || value[key] === null || value[key] === "") {
        throw new Error(`LLM ${label} response missing ${key}.`);
      }
    }
  }

  function validateBySchemaName(value, schema) {
    if (schema?.name === "genternet_infographic") {
      assertRequired(value, ["image_prompt", "theme", "items"], "infographic");
      if (!Array.isArray(value.items)) {
        throw new Error("LLM infographic response items must be an array.");
      }
    }
    if (schema?.name === "genternet_focus") {
      assertRequired(value, ["action", "selected_topic", "selected_context", "grounding_status"], "focus");
    }
    return value;
  }

  async function generateJson({ settings, systemInstruction, userText, schema, imageDataUrl = "" }) {
    const llm = Shared.normalizeLlmSettings(settings);
    const body = buildChatCompletionsBody({ settings: llm, systemInstruction, userText, schema, imageDataUrl });
    const headers = {
      "Content-Type": "application/json"
    };
    if (llm.apiKey) {
      headers.Authorization = `Bearer ${llm.apiKey}`;
    }
    const response = await requestJson(endpoint(llm.baseUrl), {
      method: "POST",
      headers,
      body
    });
    return validateBySchemaName(parseLlmJsonResponse(response), schema);
  }

  const api = {
    endpoint,
    buildChatCompletionsBody,
    parseLlmJsonResponse,
    generateJson
  };
  globalThis.GenternetLLM = api;
  if (typeof module !== "undefined") {
    module.exports = api;
  }
})();
