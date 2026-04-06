// detect.js — Handles the live detection form: API calls, UI updates, status checks

// -------------------------------------------------------
// CONFIG: Change this if your Flask server uses a different port
// -------------------------------------------------------
const API_BASE = 'http://127.0.0.1:5001';

// -------------------------------------------------------
// Update character counter as user types
// -------------------------------------------------------
const inputText = document.getElementById('inputText');
const charCount  = document.getElementById('charCount');

if (inputText) {
  inputText.addEventListener('input', function () {
    charCount.textContent = inputText.value.length;

    // Enable/disable the analyze button based on whether input is non-empty
    const btn = document.getElementById('detectBtn');
    if (btn) {
      btn.disabled = inputText.value.trim().length === 0;
    }
  });
}

// -------------------------------------------------------
// Set example text when an example button is clicked
// -------------------------------------------------------
function setExample(btn) {
  const text = btn.getAttribute('data-text');
  if (inputText) {
    inputText.value = text;
    charCount.textContent = text.length;

    // Trigger input event to update button state
    inputText.dispatchEvent(new Event('input'));

    // Scroll to textarea smoothly
    inputText.scrollIntoView({ behavior: 'smooth', block: 'center' });
    inputText.focus();
  }
}

// -------------------------------------------------------
// Clear everything
// -------------------------------------------------------
function clearAll() {
  if (inputText) inputText.value = '';
  if (charCount) charCount.textContent = '0';
  hideResults();
  hideError();

  const btn = document.getElementById('detectBtn');
  if (btn) btn.disabled = false;
}

// -------------------------------------------------------
// Main: Analyze the text by calling the Flask API
// -------------------------------------------------------
async function analyzeText() {
  const text = inputText ? inputText.value.trim() : '';

  // Validate input
  if (!text) {
    showError('Please enter some text before analyzing.');
    return;
  }

  // Show loading, hide old results
  showLoading(true);
  hideResults();
  hideError();

  try {
    // ---- Call the Flask backend ----
    const response = await fetch(`${API_BASE}/predict`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text: text }),
    });

    // Check if HTTP response is OK (status 200-299)
    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }

    const data = await response.json();

    // Update the UI with the result
    displayResult(data);

  } catch (err) {
    console.error('API Error:', err);
    showError();
  } finally {
    // Always hide the loading spinner when done
    showLoading(false);
  }
}

// -------------------------------------------------------
// Display the API result in the UI
// -------------------------------------------------------
function displayResult(data) {
  const resultArea  = document.getElementById('resultArea');
  const resultBadge = document.getElementById('resultBadge');
  const resultText  = document.getElementById('resultText');

  // Maps prediction label to CSS class and display text
  const labelMap = {
    'Hate Speech':       { cls: 'hate',    display: 'Hate Speech' },
    'Offensive Language':{ cls: 'offense', display: 'Offensive Language' },
    'Neither':           { cls: 'neither', display: 'Neither / Normal' },
  };

  const info = labelMap[data.prediction] || { cls: 'neither', display: data.prediction };

  // Update badge
  resultBadge.className = `result-badge ${info.cls}`;
  resultText.textContent = info.display;

  // Update confidence bars
  const probs = data.probabilities || {};
  setBar('hateBar',    'hatePct',    probs['Hate Speech']        || 0);
  setBar('offenseBar', 'offensePct', probs['Offensive Language'] || 0);
  setBar('neitherBar', 'neitherPct', probs['Neither']            || 0);

  // Show the results section
  resultArea.classList.add('visible');
}

// -------------------------------------------------------
// Helper: Set one confidence bar and its percentage label
// -------------------------------------------------------
function setBar(barId, pctId, value) {
  const bar = document.getElementById(barId);
  const pct = document.getElementById(pctId);
  const pctRounded = Math.round(value * 100);

  if (bar) {
    // Small delay so the CSS transition animates from 0
    setTimeout(() => { bar.style.width = pctRounded + '%'; }, 50);
  }
  if (pct) {
    pct.textContent = pctRounded + '%';
  }
}

// -------------------------------------------------------
// UI Helpers
// -------------------------------------------------------
function showLoading(show) {
  const spinner = document.getElementById('loadingSpinner');
  if (spinner) {
    spinner.classList.toggle('visible', show);
  }

  // Disable button while loading
  const btn = document.getElementById('detectBtn');
  if (btn) btn.disabled = show;
}

function hideResults() {
  const resultArea = document.getElementById('resultArea');
  if (resultArea) resultArea.classList.remove('visible');

  // Reset bars to 0 so they animate again next time
  ['hateBar', 'offenseBar', 'neitherBar'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.width = '0%';
  });
}

function showError(msg) {
  const err = document.getElementById('errorMessage');
  if (err) {
    if (msg) err.querySelector ? null : null; // if custom message needed
    err.classList.add('visible');
  }
}

function hideError() {
  const err = document.getElementById('errorMessage');
  if (err) err.classList.remove('visible');
}

// -------------------------------------------------------
// Check API status on page load and show indicator
// -------------------------------------------------------
async function checkApiStatus() {
  const dot    = document.getElementById('apiDot');
  const status = document.getElementById('apiStatus');

  try {
    const res = await fetch(`${API_BASE}/health`, {
      signal: AbortSignal.timeout(3000) // 3-second timeout
    });

    if (res.ok) {
      if (dot)    dot.style.background    = 'var(--success)';
      if (status) status.textContent      = 'Backend online';
      if (status) status.style.color      = 'var(--success)';
    } else {
      throw new Error('Not OK');
    }
  } catch {
    if (dot)    dot.style.background    = 'var(--danger)';
    if (status) status.textContent      = 'Backend offline';
    if (status) status.style.color      = 'var(--danger)';
  }
}

// Run checks on page load
document.addEventListener('DOMContentLoaded', function () {
  checkApiStatus();

  // Disable analyze button initially (no text entered)
  const btn = document.getElementById('detectBtn');
  if (btn) btn.disabled = true;
});

// Allow pressing Enter+Ctrl or Enter+Cmd to submit
document.addEventListener('keydown', function (e) {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    analyzeText();
  }
});