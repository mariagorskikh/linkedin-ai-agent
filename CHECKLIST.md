# Setup Checklist ✓

Use this checklist to ensure everything is configured correctly.

## Prerequisites

- [ ] Node.js 18+ installed (`node --version`)
- [ ] Chrome browser installed
- [ ] OpenAI API key obtained from https://platform.openai.com/api-keys
- [ ] OpenAI account has credits/billing set up

## Backend Setup

- [ ] Navigate to `server/` directory
- [ ] Run `npm install` (should install express, cors, dotenv)
- [ ] Copy `.env.example` to `.env`
- [ ] Edit `.env` and add real OpenAI API key
- [ ] Verify `.env` has `OPENAI_API_KEY=sk-...` (starts with 'sk-')
- [ ] Start server with `npm start`
- [ ] See success message with server banner
- [ ] Test server: `npm test` (optional but recommended)
- [ ] Leave terminal window open with server running

## Extension Setup

- [ ] Open Chrome
- [ ] Navigate to `chrome://extensions/`
- [ ] Enable "Developer mode" toggle (top-right)
- [ ] Click "Load unpacked"
- [ ] Select the `extension/` folder from this project
- [ ] Extension appears in list as "LinkedIn AI Reply (Local)"
- [ ] Extension shows no errors (red text)
- [ ] Extension is enabled (toggle is blue/on)

## Testing

- [ ] Server is running (check terminal window)
- [ ] Go to https://www.linkedin.com/messaging/
- [ ] Open any existing conversation (must have messages)
- [ ] See floating "🤖 AI Reply Assistant" panel on right side
- [ ] Panel has all UI elements:
  - [ ] "Use last N messages" input (default: 8)
  - [ ] "Goal / context" textarea
  - [ ] "Suggest replies" button
  - [ ] Empty results area
- [ ] Click "Suggest replies" button
- [ ] See "Generating suggestions..." message
- [ ] After 2-5 seconds, see 3 suggestions appear:
  - [ ] SHORT option
  - [ ] WARM option
  - [ ] DIRECT option
- [ ] Each suggestion has an "Insert" button
- [ ] Click an "Insert" button
- [ ] Text appears in LinkedIn message composer at bottom
- [ ] Can edit the text if desired
- [ ] Can send manually (extension doesn't auto-send)

## Troubleshooting

If something doesn't work, check:

### Panel doesn't appear
- [ ] Are you on linkedin.com/messaging/*?
- [ ] Try refreshing the page (F5)
- [ ] Check DevTools console (F12) for errors
- [ ] Try disabling/re-enabling extension

### "No messages found" error
- [ ] Is a conversation thread open and visible?
- [ ] Try scrolling through messages first
- [ ] Check browser console for `[AI Reply]` logs
- [ ] LinkedIn may have changed DOM structure (see README)

### "Backend error" or "fetch failed"
- [ ] Is server running? Check terminal
- [ ] Is it on port 8787? (default)
- [ ] Try `curl http://localhost:8787/health`
- [ ] Check firewall isn't blocking localhost

### OpenAI API errors
- [ ] Is API key correct in .env?
- [ ] Does key start with `sk-`?
- [ ] Check OpenAI account has credits
- [ ] Try running `npm test` in server folder
- [ ] Check server terminal for error details

### Insert doesn't work
- [ ] Click into the message box first
- [ ] LinkedIn may have changed composer structure
- [ ] Check DevTools for `[AI Reply] Found composer` log
- [ ] Try typing a character first, then insert

## Success Criteria

You're all set when:

✅ Server starts without errors
✅ Extension loads without errors
✅ Panel appears on LinkedIn Messages
✅ Clicking "Suggest replies" generates 3 options
✅ Clicking "Insert" puts text in composer
✅ You can edit and send the message

## Next Steps

Once everything works:

1. **Customize prompts**: Edit system instructions in `server/server.js`
2. **Adjust styling**: Modify `extension/styles.css` (panel position, colors)
3. **Change model**: Update `OPENAI_MODEL` in `.env` (gpt-4, etc.)
4. **Update selectors**: If LinkedIn changes, edit `content.js`
5. **Add features**: See ARCHITECTURE.md for extension points

## Getting Help

If stuck:

1. Check browser DevTools console (F12) for `[AI Reply]` messages
2. Check server terminal for `[Server]` messages
3. Review ARCHITECTURE.md to understand data flow
4. Test backend separately: `cd server && npm test`
5. Verify API key: `echo $OPENAI_API_KEY` (or `cat .env`)

## Security Reminders

- ✅ API key is in `.env` (server only)
- ✅ `.env` is in `.gitignore` (won't be committed)
- ✅ Extension never touches API key
- ✅ Server only accepts localhost connections
- ❌ Never share your `.env` file
- ❌ Never commit `.env` to Git
- ❌ Never put API key in extension code

---

Happy messaging! 🚀
