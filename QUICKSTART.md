# Quick Start Guide

## 5-Minute Setup

### Step 1: Install Backend Dependencies

```bash
cd server
npm install
```

### Step 2: Configure OpenAI API Key

```bash
# Copy the example file
cp .env.example .env

# Edit .env and add your OpenAI API key
# You can use nano, vim, or any text editor:
nano .env
```

Replace `your_key_here` with your actual OpenAI API key from https://platform.openai.com/api-keys

### Step 3: Start the Backend Server

```bash
npm start
```

You should see:

```
╔════════════════════════════════════════════════╗
║   LinkedIn AI Reply Server                     ║
║   Running on http://localhost:8787             ║
╚════════════════════════════════════════════════╝
```

Keep this terminal window open!

### Step 4: Load Extension in Chrome

1. Open Chrome and navigate to: `chrome://extensions/`
2. Enable **Developer mode** (toggle in top-right corner)
3. Click **"Load unpacked"**
4. Navigate to the `extension` folder inside this project
5. Click **"Select"**

You should see "LinkedIn AI Reply (Local)" in your extensions list.

### Step 5: Test It!

1. Go to https://www.linkedin.com/messaging/
2. Open any conversation thread
3. Look for the floating "🤖 AI Reply Assistant" panel on the right
4. Click **"Suggest replies"**
5. Review the 3 AI-generated suggestions
6. Click **"Insert"** on your favorite one
7. Edit if needed, then send!

## Troubleshooting

**Extension doesn't appear?**
- Make sure you're on a `linkedin.com/messaging/*` page
- Try refreshing the page
- Check Chrome DevTools console for errors (F12)

**"Backend error" message?**
- Make sure the server is running (`npm start` in server folder)
- Check that it's on port 8787
- Verify your .env file has a valid OpenAI API key

**No messages extracted?**
- Make sure a conversation thread is fully loaded and visible
- Try scrolling through the messages first
- Check browser console (F12) for `[AI Reply]` debug logs

## What's Next?

See the main README.md for:
- Detailed documentation
- Configuration options
- Development tips
- Advanced troubleshooting
