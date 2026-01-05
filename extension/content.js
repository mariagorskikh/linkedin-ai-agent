/**
 * LinkedIn AI Reply - Content Script
 * 
 * This script injects a floating panel into LinkedIn messaging pages
 * and extracts conversation context to generate AI reply suggestions.
 */

(function() {
  'use strict';

  // Prevent multiple injections
  if (window.__linkedinAIReplyInjected) {
    return;
  }
  window.__linkedinAIReplyInjected = true;

  // Get backend URL from config
  const BACKEND_URL = window.LINKEDIN_AI_REPLY_CONFIG?.BACKEND_URL || 'http://localhost:8787/draft';

  /**
   * Creates the floating UI panel using Shadow DOM
   * Shadow DOM prevents CSS conflicts with LinkedIn's styles
   */
  function createFloatingPanel() {
    // Create host element
    const host = document.createElement('div');
    host.id = 'linkedin-ai-reply-host';
    document.body.appendChild(host);

    // Attach Shadow DOM
    const shadow = host.attachShadow({ mode: 'open' });

    // Inject styles into Shadow DOM - Modern glassmorphism design
    const style = document.createElement('style');
    style.textContent = `
      :host {
        all: initial;
      }

      .ai-reply-panel {
        position: fixed;
        top: 100px;
        right: 20px;
        width: 340px;
        background: rgba(255, 255, 255, 0.75);
        backdrop-filter: blur(20px) saturate(180%);
        -webkit-backdrop-filter: blur(20px) saturate(180%);
        border: 1px solid rgba(255, 255, 255, 0.3);
        border-radius: 20px;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08), 0 2px 8px rgba(0, 0, 0, 0.04), inset 0 1px 0 rgba(255, 255, 255, 0.8);
        padding: 24px;
        z-index: 999999;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        font-size: 14px;
        color: #1a1a1a;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      }

      .ai-reply-panel:hover {
        box-shadow: 0 12px 40px rgba(0, 0, 0, 0.12), 0 4px 12px rgba(0, 0, 0, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.8);
      }

      .ai-reply-header {
        font-size: 17px;
        font-weight: 600;
        margin-bottom: 20px;
        color: #000;
        letter-spacing: -0.3px;
      }

      .ai-reply-input-group {
        margin-bottom: 16px;
      }

      .ai-reply-label {
        display: block;
        margin-bottom: 8px;
        font-size: 12px;
        font-weight: 500;
        color: #4a4a4a;
        letter-spacing: 0.3px;
      }

      .ai-reply-input,
      .ai-reply-textarea {
        width: 100%;
        padding: 12px 14px;
        background: rgba(255, 255, 255, 0.5);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        border: 1px solid rgba(0, 0, 0, 0.08);
        border-radius: 12px;
        font-size: 14px;
        color: #1a1a1a;
        box-sizing: border-box;
        transition: all 0.2s ease;
      }

      .ai-reply-input:focus,
      .ai-reply-textarea:focus {
        outline: none;
        background: rgba(255, 255, 255, 0.7);
        border-color: rgba(0, 0, 0, 0.15);
        box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.02);
      }

      .ai-reply-textarea {
        resize: vertical;
        min-height: 60px;
        line-height: 1.5;
      }

      .ai-reply-button {
        width: 100%;
        padding: 14px;
        background: rgba(0, 0, 0, 0.85);
        color: white;
        border: none;
        border-radius: 12px;
        font-size: 14px;
        font-weight: 600;
        letter-spacing: 0.3px;
        cursor: pointer;
        transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.1);
      }

      .ai-reply-button:hover {
        background: rgba(0, 0, 0, 0.95);
        transform: translateY(-1px);
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.1);
      }

      .ai-reply-button:active {
        transform: translateY(0);
      }

      .ai-reply-button:disabled {
        background: rgba(0, 0, 0, 0.3);
        cursor: not-allowed;
        transform: none;
        box-shadow: none;
      }

      .ai-reply-results {
        margin-top: 20px;
        max-height: 400px;
        overflow-y: auto;
        scrollbar-width: thin;
        scrollbar-color: rgba(0, 0, 0, 0.2) transparent;
      }

      .ai-reply-results::-webkit-scrollbar {
        width: 6px;
      }

      .ai-reply-results::-webkit-scrollbar-track {
        background: transparent;
      }

      .ai-reply-results::-webkit-scrollbar-thumb {
        background: rgba(0, 0, 0, 0.2);
        border-radius: 3px;
      }

      .ai-reply-suggestion {
        background: rgba(255, 255, 255, 0.4);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        padding: 14px;
        border-radius: 14px;
        margin-bottom: 10px;
        border: 1px solid rgba(255, 255, 255, 0.5);
        transition: all 0.2s ease;
      }

      .ai-reply-suggestion:hover {
        background: rgba(255, 255, 255, 0.6);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
      }

      .ai-reply-suggestion-label {
        font-size: 10px;
        font-weight: 700;
        color: #666;
        text-transform: uppercase;
        letter-spacing: 0.8px;
        margin-bottom: 8px;
      }

      .ai-reply-suggestion-text {
        margin-bottom: 10px;
        line-height: 1.5;
        color: #1a1a1a;
        font-size: 13px;
      }

      .ai-reply-insert-btn {
        padding: 8px 16px;
        background: rgba(0, 0, 0, 0.75);
        color: white;
        border: none;
        border-radius: 8px;
        font-size: 12px;
        font-weight: 600;
        letter-spacing: 0.3px;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .ai-reply-insert-btn:hover {
        background: rgba(0, 0, 0, 0.9);
        transform: translateY(-1px);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
      }

      .ai-reply-insert-btn:active {
        transform: translateY(0);
      }

      .ai-reply-error {
        color: #d32f2f;
        font-size: 12px;
        margin-top: 12px;
        padding: 12px 14px;
        background: rgba(255, 0, 0, 0.08);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 0, 0, 0.15);
        border-radius: 10px;
        line-height: 1.5;
      }

      .ai-reply-loading {
        color: #666;
        font-size: 12px;
        margin-top: 12px;
        font-style: normal;
        text-align: center;
        padding: 8px;
        letter-spacing: 0.3px;
      }
    `;
    shadow.appendChild(style);

    // Create panel HTML
    const panel = document.createElement('div');
    panel.className = 'ai-reply-panel';
    panel.innerHTML = `
      <div class="ai-reply-header">AI Reply Assistant</div>
      
      <div class="ai-reply-input-group">
        <label class="ai-reply-label">Use last N messages</label>
        <input type="number" class="ai-reply-input" id="message-limit" value="8" min="1" max="50">
      </div>

      <div class="ai-reply-input-group">
        <label class="ai-reply-label">Goal / context (optional)</label>
        <textarea class="ai-reply-textarea" id="goal-input" placeholder="e.g., book a call next week"></textarea>
      </div>

      <button class="ai-reply-button" id="suggest-btn">Suggest replies</button>

      <div class="ai-reply-results" id="results"></div>
    `;
    shadow.appendChild(panel);

    return shadow;
  }

  /**
   * Extract the last N messages from the current LinkedIn conversation
   * Uses multiple fallback strategies since LinkedIn frequently changes selectors
   * 
   * @param {number} limit - Number of messages to extract
   * @returns {Object} Object with messages array and other person's name
   */
  function extractLastMessages(limit) {
    console.log('[AI Reply] Extracting messages, limit:', limit);
    
    // Try to get the other person's name from the conversation header
    let otherPersonName = null;
    const headerSelectors = [
      '.msg-thread__heading',
      '.msg-overlay-conversation-bubble__header',
      'h2[class*="msg"]',
      '.msg-entity-lockup__entity-title'
    ];
    
    for (const selector of headerSelectors) {
      const headerElement = document.querySelector(selector);
      if (headerElement) {
        const nameText = headerElement.innerText || headerElement.textContent;
        if (nameText && nameText.trim() && !nameText.includes('Messaging')) {
          otherPersonName = nameText.trim().split('\n')[0].split('•')[0].trim();
          console.log('[AI Reply] Found conversation partner:', otherPersonName);
          break;
        }
      }
    }
    
    let messageItems = [];

    // Strategy 1: Try primary selectors for message list items
    const primarySelectors = [
      'li.msg-s-event-listitem',
      '.msg-s-event-listitem',
      '[data-test-id*="message"]',
      'li[data-event-urn*="message"]'
    ];

    for (const selector of primarySelectors) {
      messageItems = Array.from(document.querySelectorAll(selector));
      if (messageItems.length > 0) {
        console.log(`[AI Reply] Found ${messageItems.length} messages using selector: ${selector}`);
        break;
      }
    }

    // Strategy 2: Fallback - search within messaging thread container
    if (messageItems.length === 0) {
      console.log('[AI Reply] Primary selectors failed, trying fallback');
      const thread = document.querySelector('main');
      if (thread) {
        messageItems = Array.from(thread.querySelectorAll('[role="listitem"]'));
        console.log(`[AI Reply] Found ${messageItems.length} messages using fallback`);
      }
    }

    // Strategy 3: Last resort - find any element that looks like a message container
    if (messageItems.length === 0) {
      console.log('[AI Reply] All selectors failed, using last resort');
      const containers = document.querySelectorAll('.msg-s-message-list, [class*="message-list"]');
      containers.forEach(container => {
        const potential = Array.from(container.querySelectorAll('li, [class*="message"]'));
        if (potential.length > messageItems.length) {
          messageItems = potential;
        }
      });
      console.log(`[AI Reply] Found ${messageItems.length} messages using last resort`);
    }

    if (messageItems.length === 0) {
      console.warn('[AI Reply] No messages found on page');
      return [];
    }

    // Extract and parse messages
    const messages = [];
    
    // Take only the last N items
    const itemsToProcess = messageItems.slice(-limit);

    for (const item of itemsToProcess) {
      // Extract text content
      let text = '';
      
      // Try to find the message body element
      const bodySelectors = [
        '.msg-s-event-listitem__body',
        '.msg-s-message-group__message-text',
        '[data-test-id*="message-body"]',
        'p'
      ];

      let bodyElement = null;
      for (const selector of bodySelectors) {
        bodyElement = item.querySelector(selector);
        if (bodyElement) {
          text = bodyElement.innerText || bodyElement.textContent;
          break;
        }
      }

      // Fallback to full item text if body not found
      if (!text) {
        text = item.innerText || item.textContent;
      }

      // Clean text: trim, remove excessive whitespace
      text = text.trim().replace(/\s+/g, ' ');

      // Skip empty or very short messages (likely UI artifacts)
      if (!text || text.length < 2) {
        continue;
      }

      // Determine sender (me vs them) and extract sender name
      let sender = 'them';
      let senderName = null;
      const classList = item.className || '';
      
      // Check for self-message indicators
      const isMe = 
        classList.includes('--self') ||
        classList.includes('--me') ||
        classList.includes('msg-s-event-listitem--me') ||
        item.querySelector('[data-test-id*="me"]') ||
        item.querySelector('[class*="--self"]');
      
      if (isMe) {
        sender = 'me';
        senderName = 'Maria Gorskikh'; // You
      } else {
        // Try to extract the other person's name from the message
        const nameSelectors = [
          '.msg-s-message-group__name',
          '.msg-s-event-listitem__name',
          '[class*="message-group__name"]'
        ];
        
        for (const selector of nameSelectors) {
          const nameElement = item.querySelector(selector);
          if (nameElement) {
            senderName = (nameElement.innerText || nameElement.textContent).trim();
            break;
          }
        }
        
        // If we couldn't find name in message, use the one from header
        if (!senderName && otherPersonName) {
          senderName = otherPersonName;
        }
      }

      // Convert to OpenAI message format
      // If I (Maria) wrote it, it's an "assistant" message in the context
      // If they wrote it, it's a "user" message
      const role = sender === 'me' ? 'assistant' : 'user';

      messages.push({
        role: role,
        content: text,
        name: senderName // Include sender name
      });
    }

    console.log(`[AI Reply] Extracted ${messages.length} valid messages`);
    
    // Return both messages and other person's name
    return {
      messages: messages,
      otherPersonName: otherPersonName
    };
  }

  /**
   * Insert suggested reply into the LinkedIn message composer
   * Uses multiple strategies to ensure compatibility with LinkedIn's React-based composer
   * 
   * @param {string} text - The reply text to insert
   */
  function insertReply(text) {
    console.log('[AI Reply] Inserting reply into composer');

    // Find the message composer contenteditable element
    const composerSelectors = [
      "[contenteditable='true'][role='textbox']",
      "div.msg-form__contenteditable[contenteditable='true']",
      ".msg-form__contenteditable",
      ".msg-form__msg-content-container [contenteditable='true']",
      "[data-test-id*='composer']"
    ];

    let composer = null;
    for (const selector of composerSelectors) {
      composer = document.querySelector(selector);
      if (composer) {
        console.log('[AI Reply] Found composer with selector:', selector);
        break;
      }
    }

    if (!composer) {
      console.error('[AI Reply] Could not find message composer');
      alert('Could not find message composer. Please click into the message box first.');
      return;
    }

    // Focus first (important for React state)
    composer.focus();

    // Strategy 1: Use execCommand (works best with contenteditable)
    try {
      // Clear existing content first
      document.execCommand('selectAll', false, null);
      document.execCommand('delete', false, null);
      
      // Insert new text
      document.execCommand('insertText', false, text);
      console.log('[AI Reply] Used execCommand to insert text');
    } catch (e) {
      console.warn('[AI Reply] execCommand failed, trying fallback');
      
      // Strategy 2: Direct DOM manipulation with React event simulation
      // Clear existing content
      composer.innerHTML = '';
      composer.textContent = '';
      
      // Set the text content
      composer.innerText = text;
      
      // Create a text node and append it (more React-friendly)
      const textNode = document.createTextNode(text);
      composer.innerHTML = '';
      composer.appendChild(textNode);
    }

    // Dispatch comprehensive events for React
    // React uses SyntheticEvent system that listens to these
    
    // 1. Input event (React's main text change listener)
    const inputEvent = new InputEvent('input', {
      bubbles: true,
      cancelable: true,
      inputType: 'insertText',
      data: text,
      composed: true
    });
    composer.dispatchEvent(inputEvent);

    // 2. Change event
    const changeEvent = new Event('change', { 
      bubbles: true,
      composed: true 
    });
    composer.dispatchEvent(changeEvent);

    // 3. KeyDown event (some React apps listen for this)
    const keyDownEvent = new KeyboardEvent('keydown', {
      bubbles: true,
      cancelable: true,
      composed: true
    });
    composer.dispatchEvent(keyDownEvent);

    // 4. KeyUp event
    const keyUpEvent = new KeyboardEvent('keyup', {
      bubbles: true,
      cancelable: true,
      composed: true
    });
    composer.dispatchEvent(keyUpEvent);

    // Keep focus on composer
    composer.focus();

    // Move cursor to end
    try {
      const range = document.createRange();
      const sel = window.getSelection();
      range.selectNodeContents(composer);
      range.collapse(false); // Collapse to end
      sel.removeAllRanges();
      sel.addRange(range);
    } catch (e) {
      console.warn('[AI Reply] Could not set cursor position:', e);
    }

    console.log('[AI Reply] Reply inserted successfully');
  }

  /**
   * Call the local backend to get AI reply suggestions
   * 
   * @param {Array} messages - Conversation history
   * @param {string} goal - Optional goal/context
   * @param {string} otherPersonName - Name of the other person in conversation
   * @returns {Promise<Array>} Array of suggestion strings
   */
  async function getSuggestions(messages, goal, otherPersonName) {
    const payload = {
      messages: messages,
      goal: goal || '',
      tone: 'concise, human, not salesy',
      yourName: 'Maria Gorskikh',
      otherPersonName: otherPersonName || null
    };

    console.log('[AI Reply] Sending request to backend:', payload);

    const response = await fetch(BACKEND_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Backend error: ${response.status} ${error}`);
    }

    const data = await response.json();
    console.log('[AI Reply] Received suggestions:', data);

    return data.suggestions || [];
  }

  /**
   * Render suggestions in the results area
   * 
   * @param {HTMLElement} resultsContainer - The results container element
   * @param {Array} suggestions - Array of suggestion strings
   */
  function renderSuggestions(resultsContainer, suggestions) {
    const labels = ['Short', 'Warm', 'Direct'];
    
    resultsContainer.innerHTML = suggestions.map((text, index) => `
      <div class="ai-reply-suggestion">
        <div class="ai-reply-suggestion-label">${labels[index] || `Option ${index + 1}`}</div>
        <div class="ai-reply-suggestion-text">${escapeHtml(text)}</div>
        <button class="ai-reply-insert-btn" data-suggestion="${escapeHtml(text)}">Insert</button>
      </div>
    `).join('');

    // Attach click handlers to insert buttons
    resultsContainer.querySelectorAll('.ai-reply-insert-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const text = btn.getAttribute('data-suggestion');
        insertReply(text);
      });
    });
  }

  /**
   * Escape HTML to prevent XSS
   */
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  /**
   * Initialize the extension
   */
  function init() {
    console.log('[AI Reply] Initializing extension');

    // Create and inject the floating panel
    const shadow = createFloatingPanel();

    // Get references to UI elements
    const limitInput = shadow.getElementById('message-limit');
    const goalInput = shadow.getElementById('goal-input');
    const suggestBtn = shadow.getElementById('suggest-btn');
    const resultsDiv = shadow.getElementById('results');

    // Handle "Suggest replies" button click
    suggestBtn.addEventListener('click', async () => {
      console.log('[AI Reply] Suggest button clicked');

      // Clear previous results
      resultsDiv.innerHTML = '<div class="ai-reply-loading">Generating suggestions...</div>';

      // Disable button during processing
      suggestBtn.disabled = true;

      try {
        // Extract messages
        const limit = parseInt(limitInput.value) || 8;
        const extracted = extractLastMessages(limit);

        if (!extracted.messages || extracted.messages.length === 0) {
          throw new Error('No messages found in the conversation. Make sure a conversation is open.');
        }

        // Get goal/context
        const goal = goalInput.value.trim();

        // Call backend with messages and other person's name
        const suggestions = await getSuggestions(extracted.messages, goal, extracted.otherPersonName);

        if (!suggestions || suggestions.length === 0) {
          throw new Error('No suggestions returned from backend');
        }

        // Render suggestions
        renderSuggestions(resultsDiv, suggestions);

      } catch (error) {
        console.error('[AI Reply] Error:', error);
        resultsDiv.innerHTML = `
          <div class="ai-reply-error">
            <strong>Error:</strong> ${escapeHtml(error.message)}
            <br><br>
            Make sure the backend server is running at ${BACKEND_URL}
          </div>
        `;
      } finally {
        // Re-enable button
        suggestBtn.disabled = false;
      }
    });

    console.log('[AI Reply] Extension initialized successfully');
  }

  // Wait for DOM to be fully loaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();

