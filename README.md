# LinkedIn AI Reply Assistant

A Chrome Extension that suggests AI-powered reply messages for LinkedIn conversations. Uses OpenAI to generate personalized, contextual responses.

## ✨ Features

- 🤖 **AI-Powered Suggestions**: Get 3 styles of replies (Short, Warm, Direct)
- 👤 **Personalized**: Addresses contacts by name automatically
- 🎯 **Context-Aware**: Understands conversation history
- 🔒 **Privacy-First**: API key never stored in extension
- 💎 **Modern Design**: Beautiful glassmorphism UI
- ⚡ **One-Click Insert**: Insert suggestions directly into LinkedIn composer

## 🚀 Quick Start (2 Options)

### **Option 1: Use Maria's Backend (Easiest - No API Key Needed!)**

Perfect if you don't have an OpenAI API key or don't want to deploy your own server.

1. **Load the Extension**
   - Open Chrome and go to `chrome://extensions/`
   - Enable **"Developer mode"** (top-right toggle)
   - Click **"Load unpacked"**
   - Select the `extension` folder
   - ✅ Done! The extension is ready to use

2. **That's It!**
   - Go to [LinkedIn Messages](https://www.linkedin.com/messaging/)
   - Open any conversation
   - Click **"Suggest replies"**
   - Enjoy AI-powered suggestions!

---

### **Option 2: Deploy Your Own Backend**

Choose this if you want full control and your own OpenAI API key.

#### **Requirements**
- Node.js 18+
- OpenAI API key ([get one here](https://platform.openai.com/api-keys))
- Railway account (for deployment) OR run locally

#### **A. Run Backend Locally**

```bash
# 1. Navigate to server folder
cd server

# 2. Install dependencies
npm install

# 3. Create .env file
cp .env.example .env

# 4. Edit .env and add your OpenAI API key
# OPENAI_API_KEY=sk-...

# 5. Start server
npm start
```

Server will run on `http://localhost:8787`

#### **B. Deploy to Railway (Recommended)**

```bash
# 1. Navigate to server folder
cd server

# 2. Login to Railway
railway login

# 3. Link to Railway service
railway service

# 4. Set environment variables
railway variables --set "OPENAI_API_KEY=sk-..." --set "OPENAI_MODEL=gpt-4.1-mini"

# 5. Deploy
railway up

# 6. Get your URL
railway domain
```

You'll get a URL like: `https://your-app.railway.app`

#### **C. Update Extension to Use Your Backend**

Edit `extension/config.js`:

```javascript
const BACKEND_URL = 'https://your-railway-app.railway.app/draft';
```

Then reload the extension in Chrome:
- Go to `chrome://extensions/`
- Click the reload icon (↻) on "LinkedIn AI Reply"

---

## 📖 How to Use

1. **Go to LinkedIn Messages**
   - Visit https://www.linkedin.com/messaging/
   - Open any conversation thread

2. **Use the Assistant Panel**
   - You'll see a floating "AI Reply Assistant" panel on the right
   - **Use last N messages**: Number of messages to include as context (default: 8)
   - **Goal / context**: Optional hint like "book a call" or "politely decline"

3. **Generate Suggestions**
   - Click **"Suggest replies"**
   - Wait 2-5 seconds

4. **Insert Your Favorite**
   - Review the 3 AI-generated options
   - Click **"Insert"** on your favorite
   - Text appears in LinkedIn's message composer
   - Edit if needed, then send!

## 🎨 Features in Detail

### **Personalization**
- Automatically detects the other person's name
- Addresses them naturally (e.g., "Hi Dave,")
- Knows who said what in the conversation

### **Context Understanding**
- Reads conversation history
- Identifies if you're following up on your own message
- Understands if they asked a question

### **3 Reply Styles**
1. **SHORT**: Brief and to-the-point (1-2 sentences)
2. **WARM**: Friendly and conversational (2-3 sentences)
3. **DIRECT**: Clear and professional (2-4 sentences)

### **Smart Insertion**
- Uses multiple strategies to insert into LinkedIn's composer
- Handles React's synthetic events correctly
- Preserves formatting

## 🏗️ Architecture

```
┌─────────────────────┐
│  Chrome Extension   │  ← Runs in browser
│  (extension/)       │  ← Extracts messages
└──────────┬──────────┘
           │ HTTP POST
           ▼
┌─────────────────────┐
│  Backend Server     │  ← Node.js + Express
│  (server/)          │  ← Calls OpenAI API
└──────────┬──────────┘
           │ HTTPS
           ▼
┌─────────────────────┐
│  OpenAI API         │  ← Generates replies
└─────────────────────┘
```

**Security**: The OpenAI API key is ONLY on the backend server, never in the extension.

## 📁 Project Structure

```
linkedin-ai-reply/
├── extension/              # Chrome Extension
│   ├── manifest.json       # Extension config (Manifest V3)
│   ├── config.js          # Backend URL configuration
│   ├── content.js         # Main logic (DOM extraction, UI)
│   └── styles.css         # Modern glassmorphism UI
│
├── server/                 # Backend Server
│   ├── package.json       # Dependencies
│   ├── server.js          # Express + OpenAI integration
│   └── .env.example       # API key template
│
├── README.md              # This file
├── START_HERE.md          # Beginner-friendly guide
├── QUICKSTART.md          # 5-minute setup
├── CHECKLIST.md           # Setup verification
├── ARCHITECTURE.md        # Technical deep-dive
└── RAILWAY_DEPLOY.md      # Deployment guide
```

## ⚙️ Configuration

### **Extension Settings**

Edit `extension/config.js`:
- `BACKEND_URL`: Server endpoint URL

### **Server Settings**

Edit `server/.env`:
- `OPENAI_API_KEY`: Your OpenAI API key (required)
- `OPENAI_MODEL`: Model to use (default: `gpt-4.1-mini`)
- `PORT`: Server port (default: `8787`)

## 🧪 Testing

### **Test the Backend**

```bash
cd server
npm test
```

This sends a sample conversation and displays 3 AI-generated suggestions.

### **Test the Extension**

1. Load extension in Chrome
2. Go to LinkedIn Messages
3. Open any conversation
4. Click "Suggest replies"
5. Verify 3 suggestions appear
6. Click "Insert" and verify text appears in composer

## 🐛 Troubleshooting

### **Extension doesn't appear**
- ✅ Make sure you're on `linkedin.com/messaging/*`
- ✅ Refresh the page (F5)
- ✅ Check Chrome DevTools console for errors (F12)

### **"No messages found" error**
- ✅ Make sure a conversation thread is open and visible
- ✅ Try scrolling through messages first
- ✅ Check browser console for `[AI Reply]` debug logs

### **"Backend error" message**
- ✅ Check that backend server is running
- ✅ Verify `config.js` has correct URL
- ✅ Test backend: `curl http://localhost:8787/health` or `curl https://your-app.railway.app/health`

### **"Insert" doesn't work**
- ✅ Click into the LinkedIn message box first
- ✅ Try refreshing the page
- ✅ Check browser console for errors

### **OpenAI API errors**
- ✅ Verify API key is correct in `.env`
- ✅ Check you have credits in your OpenAI account
- ✅ Try a different model (e.g., `gpt-4o-mini`)

## 💰 Cost

### **Using Maria's Backend**
- **Free** for you! (Maria pays for API calls)
- Fair usage expected 😊

### **Your Own Backend**

**OpenAI API:**
- gpt-4.1-mini: ~$0.01 per 100 suggestions
- gpt-4o-mini: ~$0.02 per 100 suggestions
- Typical usage: $1-5/month

**Railway Hosting:**
- Free trial: $5 credit
- After trial: ~$1-3/month for this server

**Total: ~$2-8/month** for your own setup

## 🔒 Privacy & Security

- ✅ **API Key Security**: Never stored in extension, only on backend
- ✅ **Local Processing**: Messages extracted locally in browser
- ✅ **No Storage**: Conversations not saved (OpenAI `store: false`)
- ✅ **Open Source**: All code is visible and auditable
- ✅ **No Telemetry**: Zero tracking or analytics

## 📝 Customization

### **Change Reply Styles**

Edit `server/server.js`, lines ~90-110 (system prompt)

### **Adjust Panel Position**

Edit `extension/styles.css`:
```css
.ai-reply-panel {
  top: 100px;    /* Change vertical position */
  right: 20px;   /* Change horizontal position */
}
```

### **Change Default Message Limit**

Edit `extension/content.js`, line ~250:
```javascript
<input type="number" class="ai-reply-input" id="message-limit" value="8" min="1" max="50">
```

Change `value="8"` to your preferred default.

## 🤝 Sharing with Friends

### **If they use your backend:**
1. Share the `extension` folder
2. Tell them your Railway URL
3. They edit `extension/config.js` with your URL
4. They load the extension in Chrome
5. Done! No API key needed for them

### **If they deploy their own:**
1. Share the entire repository
2. They follow "Option 2" setup above
3. They use their own OpenAI API key

## 🚀 Updates

### **To update the extension:**
1. Make changes to extension files
2. Go to `chrome://extensions/`
3. Click reload icon (↻) on "LinkedIn AI Reply"

### **To update the backend:**

**Local:**
```bash
# Stop server (Ctrl+C)
# Make changes
npm start
```

**Railway:**
```bash
cd server
railway up
```

## 📚 Additional Documentation

- **START_HERE.md** - Beginner-friendly overview
- **QUICKSTART.md** - Fast 5-minute setup guide
- **CHECKLIST.md** - Step-by-step verification
- **ARCHITECTURE.md** - Technical deep-dive
- **RAILWAY_DEPLOY.md** - Detailed deployment guide

## ⚠️ Known Limitations

1. **LinkedIn DOM Changes**: Selectors may break when LinkedIn updates their UI (fallbacks included)
2. **Single Thread Only**: Must have conversation visible and loaded
3. **No Auto-Send**: Extension only inserts text, you send manually (by design!)
4. **English Prompts**: System instructions are in English
5. **Chrome Only**: Designed for Chrome (may work in Edge/Brave)

## 🛠️ Development

### **Extension Development**
- No build step needed
- Edit files and reload extension
- Check console: `[AI Reply]` prefix

### **Backend Development**
```bash
cd server
npm install
npm start
```

- Server logs show all requests
- Test endpoint: `npm test`

## 📄 License

MIT License - Feel free to use, modify, and share!

## 🙏 Credits

Built with ❤️ for better LinkedIn messaging.

- **OpenAI**: For the amazing AI models
- **Railway**: For easy deployment
- **You**: For using and improving this tool!

## 💡 Tips

- **More context = better suggestions** (but slower and costlier)
- **Use the goal field** to steer replies ("book a call", "politely decline")
- **Edit before sending** - suggestions are starting points, not final copy
- **Test with `npm test`** before using the extension

## 🐞 Found a Bug?

Check the browser console (F12) for `[AI Reply]` debug messages. Most issues are due to:
1. LinkedIn DOM changes (update selectors)
2. Backend not running
3. Wrong backend URL in config

## 🎉 Enjoy!

Now go craft some amazing LinkedIn messages! 🚀

---

**Quick Links:**
- [OpenAI Platform](https://platform.openai.com/)
- [Railway Dashboard](https://railway.app/dashboard)
- [Chrome Extensions](chrome://extensions/)
- [LinkedIn Messages](https://www.linkedin.com/messaging/)
