(() => {
  const infographicItem = {
    type: "object",
    required: [
      "id",
      "rank",
      "role",
      "label",
      "headline",
      "importance_score",
      "importance_reason",
      "source_evidence",
      "source_link_ids"
    ],
    additionalProperties: false,
    properties: {
      id: { type: "string" },
      rank: { type: "integer" },
      role: { type: "string", enum: ["hero", "medium", "builder"] },
      label: { type: "string" },
      headline: { type: "string" },
      importance_score: { type: "integer" },
      importance_reason: { type: "string" },
      source_evidence: { type: "string" },
      source_link_ids: { type: "array", items: { type: "string" } }
    }
  };

  const infographic = {
    name: "genternet_infographic",
    schema: {
      type: "object",
      required: ["image_prompt", "theme", "items", "notes"],
      additionalProperties: false,
      properties: {
        image_prompt: { type: "string" },
        theme: { type: "string" },
        items: { type: "array", items: infographicItem },
        notes: { type: "string" }
      }
    }
  };

  const focus = {
    name: "genternet_focus",
    schema: {
      type: "object",
      required: [
        "action",
        "selected_topic",
        "selected_context",
        "link_url",
        "link_text",
        "link_id",
        "image_prompt",
        "reason",
        "grounding_status"
      ],
      additionalProperties: false,
      properties: {
        action: { type: "string", enum: ["regenerate_infographic", "none"] },
        selected_topic: { type: "string" },
        selected_context: { type: "string" },
        link_url: { type: "string" },
        link_text: { type: "string" },
        link_id: { type: "string" },
        image_prompt: { type: "string" },
        reason: { type: "string" },
        grounding_status: { type: "string" }
      }
    }
  };

  const api = { infographic, focus };
  globalThis.GenternetSchemas = api;
  if (typeof module !== "undefined") {
    module.exports = api;
  }
})();
