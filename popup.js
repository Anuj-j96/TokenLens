const LIMITS = {
  'ChatGPT': 128000,
  'Claude': 200000,
  'Gemini': 1000000,
  'Grok': 131072,
  'Muse': 350000,
  'Copilot': 128000,
  'Perplexity': 128000,
  'DeepSeek': 128000,
  'Ollama / Qwen': 32768,
  'Other AI': 128000
};
const aiSel = document.getElementById('ai');
Object.keys(LIMITS).forEach(k => {
  const o = document.createElement('option');
  o.value = k; o.textContent = k + ' - ' + LIMITS[k].toLocaleString();
  aiSel.appendChild(o);
});
const limitInput = document.getElementById('limit');
const enabledInput = document.getElementById('enabled');
aiSel.addEventListener('change', () => { limitInput.value = LIMITS[aiSel.value]; });
chrome.storage.local.get(['tokenOverlay'], (r) => {
  const s = r.tokenOverlay || {};
  aiSel.value = s.ai || 'ChatGPT';
  limitInput.value = s.limit || LIMITS[aiSel.value];
  enabledInput.checked = s.enabled !== false;
});
document.getElementById('save').addEventListener('click', () => {
  const v = parseInt(limitInput.value, 10);
  chrome.storage.local.get(['tokenOverlay'], (r) => {
    const s = r.tokenOverlay || {};
    s.ai = aiSel.value;
    s.limit = v > 1000 ? v : LIMITS[aiSel.value];
    s.enabled = enabledInput.checked;
    chrome.storage.local.set({ tokenOverlay: s }, () => window.close());
  });
});
document.getElementById('toggle').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab && tab.id) chrome.tabs.sendMessage(tab.id, { type: 'TOGGLE_OVERLAY' });
});
document.getElementById('reset').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab && tab.id) chrome.tabs.sendMessage(tab.id, { type: 'RESET_OVERLAY' });
});
