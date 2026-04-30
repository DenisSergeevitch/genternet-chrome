importScripts(
  "runtime/shared.js",
  "runtime/prompts.js",
  "runtime/schemas.js",
  "runtime/llm-openai-compatible.js",
  "runtime/image-providers.js",
  "runtime/core.js"
);

const SETTINGS_KEY = "genternetImageSettings";
const PENDING_VISUALIZE_TAB_KEY = "genternetPendingVisualizeTabId";
const VISUALIZE_MESSAGE = "GENTERNET_VISUALIZE_V2";
const CLOSE_MESSAGE = "GENTERNET_CLOSE_V2";
const { normalizeSettings, hasCompleteSettings } = GenternetShared;

function errorMessage(error) {
  return error?.message || String(error);
}

function respondWith(promise, sendResponse) {
  promise.then(sendResponse).catch((error) => {
    sendResponse({ ok: false, error: errorMessage(error) });
  });
}

async function storedSettingsValue() {
  const stored = await chrome.storage.local.get(SETTINGS_KEY);
  return stored[SETTINGS_KEY];
}

async function imageSettings(override) {
  if (override) {
    return normalizeSettings(override);
  }
  return normalizeSettings(await storedSettingsValue());
}

async function configuredImageSettings() {
  const stored = await storedSettingsValue();
  return hasCompleteSettings(stored) ? normalizeSettings(stored) : null;
}

async function setPendingVisualizeTab(tabId) {
  if (!tabId) {
    return;
  }
  await chrome.storage.session.set({ [PENDING_VISUALIZE_TAB_KEY]: tabId });
}

async function getPendingVisualizeTabId() {
  const stored = await chrome.storage.session.get(PENDING_VISUALIZE_TAB_KEY);
  return stored[PENDING_VISUALIZE_TAB_KEY] || null;
}

async function clearPendingVisualizeTab() {
  await chrome.storage.session.remove(PENDING_VISUALIZE_TAB_KEY);
}

async function pendingTabInfo() {
  const tabId = await getPendingVisualizeTabId();
  if (!tabId) {
    return null;
  }
  try {
    const tab = await chrome.tabs.get(tabId);
    return {
      id: tab.id,
      title: tab.title || "",
      url: tab.url || ""
    };
  } catch {
    await clearPendingVisualizeTab();
    return null;
  }
}

async function openSettingsForTab(tab) {
  await setPendingVisualizeTab(tab?.id);
  await chrome.runtime.openOptionsPage();
}

async function focusTab(tabId) {
  await chrome.tabs.update(tabId, { active: true });
}

async function sendToTab(tabId, message) {
  if (!tabId) {
    return { ok: false, error: "No active tab." };
  }
  try {
    const response = await chrome.tabs.sendMessage(tabId, message);
    if (response) {
      return response;
    }
    throw new Error("No compatible Genternet content listener.");
  } catch (error) {
    await chrome.scripting.insertCSS({ target: { tabId }, files: ["overlay.css"] });
    await chrome.scripting.executeScript({ target: { tabId }, files: ["runtime/shared.js", "content.js"] });
    return chrome.tabs.sendMessage(tabId, message);
  }
}

async function sendToActiveTab(message) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.id) {
    return { ok: false, error: "No active tab." };
  }
  return sendToTab(tab.id, message);
}

async function sendToPendingTab(message) {
  const tabId = await getPendingVisualizeTabId();
  if (!tabId) {
    return { ok: false, error: "No page is waiting. Open the page and click the Genternet toolbar icon again." };
  }
  await focusTab(tabId);
  const response = await sendToTab(tabId, message);
  if (!response?.error) {
    await clearPendingVisualizeTab();
  }
  return response;
}

async function postHarnessJson(path, body) {
  if (!String(path || "").startsWith("/api/")) {
    return { ok: false, error: "Unsupported harness endpoint." };
  }
  try {
    const settings = await imageSettings();
    const json = await GenternetRuntime.handleHarnessPost(path, body || {}, settings);
    return { ok: true, json };
  } catch (error) {
    return { ok: false, error: errorMessage(error) };
  }
}

async function openSourceTab(url) {
  const value = String(url || "").trim();
  if (!value) {
    return { ok: false, error: "No source URL." };
  }
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    return { ok: false, error: "Invalid source URL." };
  }
  if (!["http:", "https:", "file:"].includes(parsed.protocol)) {
    return { ok: false, error: "Unsupported source URL." };
  }
  const tab = await chrome.tabs.create({ url: parsed.href, active: true });
  return { ok: true, tabId: tab.id };
}

async function handleActionClick(tab) {
  const settings = await configuredImageSettings();
  if (!settings) {
    await openSettingsForTab(tab);
    return;
  }
  await sendToTab(tab?.id, { type: VISUALIZE_MESSAGE, settings });
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message && message.type === "GENTERNET_GET_SETTINGS_STATE") {
    respondWith(
      Promise.all([storedSettingsValue(), pendingTabInfo()]).then(([stored, pendingTab]) => ({
        settings: normalizeSettings(stored),
        complete: hasCompleteSettings(stored),
        pendingTab
      })),
      sendResponse
    );
    return true;
  }

  if (message && message.type === "GENTERNET_HARNESS_POST") {
    respondWith(postHarnessJson(message.path, message.body), sendResponse);
    return true;
  }

  if (message && message.type === "GENTERNET_OPEN_SOURCE_TAB") {
    respondWith(openSourceTab(message.url), sendResponse);
    return true;
  }

  if (message && message.type === "GENTERNET_VISUALIZE_ACTIVE_TAB") {
    respondWith(
      imageSettings(message.settings).then((settings) => sendToActiveTab({ type: VISUALIZE_MESSAGE, settings })),
      sendResponse
    );
    return true;
  }

  if (message && message.type === "GENTERNET_VISUALIZE_PENDING_TAB") {
    respondWith(
      imageSettings(message.settings).then((settings) => sendToPendingTab({ type: VISUALIZE_MESSAGE, settings })),
      sendResponse
    );
    return true;
  }

  if (message && message.type === "GENTERNET_CLOSE_ACTIVE_TAB") {
    respondWith(sendToActiveTab({ type: CLOSE_MESSAGE }), sendResponse);
    return true;
  }

  return false;
});

chrome.action.onClicked.addListener((tab) => {
  handleActionClick(tab).catch((error) => {
    console.error(error);
  });
});
