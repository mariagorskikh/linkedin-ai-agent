# Architecture Overview

## System Flow

```
┌─────────────────────────────────────────────────────────────┐
│  LinkedIn Messages Page (linkedin.com/messaging/*)          │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  Chrome Extension (content.js)                        │  │
│  │                                                        │  │
│  │  1. Inject floating UI panel (Shadow DOM)             │  │
│  │  2. User clicks "Suggest replies"                     │  │
│  │  3. Extract last N messages from page                 │  │
│  │  4. Parse: sender, text, role                         │  │
│  └───────────────────────────────────────────────────────┘  │
└────────────────────────────┬────────────────────────────────┘
                             │
                             │ HTTP POST
                             │ JSON: {messages, goal, tone}
                             ▼
┌─────────────────────────────────────────────────────────────┐
│  Local Backend Server (http://localhost:8787)               │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  Express Server (server.js)                           │  │
│  │                                                        │  │
│  │  1. Receive conversation context                      │  │
│  │  2. Build instruction prompt                          │  │
│  │  3. Add system message with guidelines                │  │
│  └───────────────────────────────────────────────────────┘  │
└────────────────────────────┬────────────────────────────────┘
                             │
                             │ HTTPS POST
                             │ Authorization: Bearer <API_KEY>
                             ▼
┌─────────────────────────────────────────────────────────────┐
│  OpenAI Responses API                                        │
│  (api.openai.com/v1/responses)                              │
│                                                              │
│  - Process conversation history                             │
│  - Generate 3 reply suggestions                             │
│  - Return structured output                                 │
└────────────────────────────┬────────────────────────────────┘
                             │
                             │ JSON Response
                             │ {output: [...]}
                             ▼
┌─────────────────────────────────────────────────────────────┐
│  Local Backend Server                                        │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  1. Parse OpenAI response                             │  │
│  │  2. Extract 3 suggestions                             │  │
│  │  3. Fallback parsing if JSON fails                    │  │
│  └───────────────────────────────────────────────────────┘  │
└────────────────────────────┬────────────────────────────────┘
                             │
                             │ JSON: {suggestions: [...]}
                             ▼
┌─────────────────────────────────────────────────────────────┐
│  Chrome Extension                                            │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  1. Render 3 suggestions in UI                        │  │
│  │  2. User clicks "Insert" on preferred reply           │  │
│  │  3. Find LinkedIn message composer                    │  │
│  │  4. Set text and dispatch input events                │  │
│  │  5. User reviews, edits, and sends manually           │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## Component Details

### Chrome Extension (Manifest V3)

**Files:**
- `manifest.json` - Extension configuration
- `content.js` - Main logic (DOM interaction, API calls)
- `styles.css` - UI styling (injected into Shadow DOM)

**Key Features:**
- Runs only on `linkedin.com/messaging/*` pages
- Uses Shadow DOM to prevent CSS conflicts
- No background scripts (action only on user click)
- No API key storage (security)

**DOM Extraction Strategy:**
```javascript
Priority 1: Try known LinkedIn selectors
  - li.msg-s-event-listitem
  - .msg-s-event-listitem
  - [data-test-id*="message"]

Priority 2: Fallback to role-based search
  - Find <main>, look for [role="listitem"]

Priority 3: Last resort pattern matching
  - Search for elements with "message" in class names
```

**Message Parsing:**
```javascript
For each message element:
  1. Extract text from .msg-s-event-listitem__body or fallback
  2. Determine sender:
     - Classes contain "--self" or "--me" → sender = "me"
     - Otherwise → sender = "them"
  3. Convert to OpenAI format:
     - sender="me" → role="assistant"
     - sender="them" → role="user"
```

**Insertion Logic:**
```javascript
1. Find composer: [contenteditable='true'][role='textbox']
2. Set: composer.innerText = suggestion
3. Dispatch: InputEvent('input', {bubbles: true})
4. Focus composer
```

### Backend Server (Node.js + Express)

**Files:**
- `server.js` - Express server + OpenAI integration
- `package.json` - Dependencies (express, cors, dotenv)
- `.env` - Environment variables (API key)

**Endpoints:**
- `POST /draft` - Generate reply suggestions
- `GET /health` - Health check
- `GET /` - API documentation

**Request Flow:**
```javascript
1. Validate request body
   - messages must be array
   - each message has {role, content}

2. Build prompt
   - System instruction with guidelines
   - Conversation history
   - Goal/context (if provided)
   - Request for JSON output

3. Call OpenAI API
   - POST to /v1/responses
   - Include Authorization header
   - Set store: false (privacy)

4. Parse response
   - Try JSON.parse() first
   - Fallback: extract text lines
   - Return 3 suggestions
```

**Prompt Engineering:**
```
System prompt includes:
- Write 3 reply styles: Short, Warm, Direct
- Max 300 characters each
- Sound human, not corporate
- Answer questions asked
- Work toward goal (if provided)
- Return JSON: {"suggestions":[...]}
```

### Security Model

```
┌──────────────────┐
│  Extension       │  ← NO API KEY
│  (Public)        │  ← Runs in user's browser
└──────────────────┘  ← Can be inspected

         │
         │ localhost only
         ▼

┌──────────────────┐
│  Backend Server  │  ← API KEY HERE
│  (Private)       │  ← Runs on user's machine
└──────────────────┘  ← Not exposed to web

         │
         │ HTTPS + API key
         ▼

┌──────────────────┐
│  OpenAI API      │
└──────────────────┘
```

**Why this matters:**
- Extension code is visible to anyone (inspect extension files)
- If API key was in extension, anyone could steal it
- Backend runs locally, API key never leaves user's machine
- Only backend talks to OpenAI (with authentication)

## Data Flow Example

**Input:**
```json
{
  "messages": [
    {"role": "user", "content": "Hey! Loved your post about AI"},
    {"role": "assistant", "content": "Thanks! It took weeks to write"},
    {"role": "user", "content": "Would you be open to a quick call?"}
  ],
  "goal": "book a call next week",
  "tone": "concise, human, not salesy"
}
```

**OpenAI Request:**
```json
{
  "model": "gpt-4.1-mini",
  "store": false,
  "input": [
    {"role": "system", "content": "You are a LinkedIn messaging assistant..."},
    {"role": "user", "content": "Hey! Loved your post about AI"},
    {"role": "assistant", "content": "Thanks! It took weeks to write"},
    {"role": "user", "content": "Would you be open to a quick call?"},
    {"role": "user", "content": "Goal/context: book a call next week"},
    {"role": "user", "content": "Return exactly 3 suggestions as JSON..."}
  ]
}
```

**OpenAI Response:**
```json
{
  "output": [
    {
      "content": "{\"suggestions\":[\"Absolutely! How's Tuesday or Wednesday next week?\",\"I'd love to! Let me know a few times that work for you next week.\",\"Yes, let's do it. I'm free Tuesday afternoon or Thursday morning if that works?\"]}"
    }
  ]
}
```

**Final Output:**
```json
{
  "suggestions": [
    "Absolutely! How's Tuesday or Wednesday next week?",
    "I'd love to! Let me know a few times that work for you next week.",
    "Yes, let's do it. I'm free Tuesday afternoon or Thursday morning if that works?"
  ]
}
```

## Error Handling

### Extension
- Message extraction fails → Show "No messages found" error
- Backend unreachable → Show "Make sure server is running" error
- Composer not found → Alert user to click into message box

### Backend
- Invalid request → 400 Bad Request with details
- OpenAI API error → 500 with error message
- JSON parsing fails → Fallback to text extraction
- No suggestions generated → Use generic fallback

## Performance Considerations

- **No polling**: Extension only acts on button click
- **No storage**: Conversations aren't cached
- **Minimal DOM queries**: Use specific selectors first
- **Shadow DOM**: Prevents style recalculation conflicts
- **Single endpoint**: One API call per suggestion request

## Extensibility

Want to add features? Here's where to start:

**New reply styles:**
- Edit system prompt in `server.js`

**Different AI models:**
- Change `OPENAI_MODEL` in `.env`
- Or add model selector to extension UI

**Store user preferences:**
- Use `chrome.storage.sync` in extension
- Read preferences before API call

**Support other platforms:**
- Duplicate content script
- Update manifest with new URL patterns
- Adjust DOM selectors per platform

**Better error messages:**
- Add error codes to backend responses
- Map codes to user-friendly messages in extension

## Debugging Tips

**Extension issues:**
```javascript
// content.js already has console.log statements
// Look for: [AI Reply] prefix in Chrome DevTools
```

**Backend issues:**
```javascript
// server.js logs all requests
// Watch terminal for: [Server] prefix
```

**Test backend separately:**
```bash
cd server
npm test  # Runs test-api.js
```

**Inspect OpenAI calls:**
```javascript
// Add to server.js before OpenAI call:
console.log('OpenAI request:', JSON.stringify(input, null, 2));

// Add after OpenAI response:
console.log('OpenAI response:', JSON.stringify(openaiData, null, 2));
```

## Known Limitations

1. **LinkedIn DOM fragility**: Selectors break when LinkedIn updates
2. **Single thread only**: Must have conversation visible and loaded
3. **No retry logic**: If API fails, user must click again
4. **English-only prompts**: System prompt is in English
5. **No message history**: Each request is independent

## Future Improvements

- Automatic selector detection/learning
- Local caching of recent suggestions
- Support for image/file attachments in context
- Multi-language prompt templates
- Retry with exponential backoff
- Browser extension for Firefox/Edge
- Settings UI for customization
