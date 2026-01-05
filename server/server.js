/**
 * LinkedIn AI Reply - Backend Server
 * 
 * This Express server receives conversation context from the Chrome extension
 * and generates reply suggestions using OpenAI's API.
 * 
 * The OpenAI API key is stored ONLY on the server, never in the extension.
 */

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config();

const app = express();
const PORT = process.env.PORT || 8787;

// Middleware
// Allow requests from Chrome extension (including from Railway deployment)
app.use(cors({
  origin: '*', // Allow all origins for Chrome extension compatibility
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type']
}));
app.use(express.json()); // Parse JSON request bodies

// Validate required environment variables
if (!process.env.OPENAI_API_KEY) {
  console.error('ERROR: OPENAI_API_KEY is not set in .env file');
  process.exit(1);
}

/**
 * POST /draft
 * 
 * Accepts conversation context and returns 3 AI-generated reply suggestions
 * 
 * Request body:
 * {
 *   messages: [{role: "user"|"assistant", content: "..."}],
 *   goal: "optional context/goal",
 *   tone: "suggested tone"
 * }
 * 
 * Response:
 * {
 *   suggestions: ["reply1", "reply2", "reply3"]
 * }
 */
app.post('/draft', async (req, res) => {
  console.log('[Server] Received /draft request');

  try {
    const { messages, goal, tone, yourName, otherPersonName } = req.body;

    // Validate input
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ 
        error: 'Invalid request: messages must be an array' 
      });
    }

    if (messages.length === 0) {
      return res.status(400).json({ 
        error: 'Invalid request: messages array is empty' 
      });
    }

    // Validate message structure
    for (const msg of messages) {
      if (!msg.role || !msg.content) {
        return res.status(400).json({ 
          error: 'Invalid message format: each message must have role and content' 
        });
      }
    }

    console.log(`[Server] Processing ${messages.length} messages`);
    console.log(`[Server] Your name: ${yourName || 'unknown'}, Other person: ${otherPersonName || 'unknown'}`);

    // Build the system instruction prompt with context about who's who
    const yourNameText = yourName || 'You';
    const otherPersonText = otherPersonName ? otherPersonName.split(' ')[0] : 'them'; // Use first name
    
    const systemPrompt = `You are a LinkedIn messaging assistant helping ${yourNameText} write messages${otherPersonName ? ` to ${otherPersonName}` : ''}.

CRITICAL CONTEXT - WHO YOU ARE:
- YOU ARE ${yourNameText}
- You are writing the NEXT message that ${yourNameText} will send
- You are communicating with ${otherPersonText}
- Generate what ${yourNameText} should write next in this conversation

CONVERSATION HISTORY:
- Messages marked "assistant" are what ${yourNameText} already sent
- Messages marked "user" are what ${otherPersonText} sent
- You are generating ${yourNameText}'s NEXT outgoing message

GUIDELINES:
- Write 3 different message options with these styles:
  1. SHORT: Brief and to-the-point (1-2 sentences max)
  2. WARM: Friendly and conversational (2-3 sentences)
  3. DIRECT: Clear and professional (2-4 sentences)
- Keep each message under 300 characters
- IMPORTANT: You are writing FROM ${yourNameText} TO ${otherPersonText}, not the other way around
${otherPersonName ? `- Address ${otherPersonText} by their first name when natural (e.g., "Hi ${otherPersonText},")` : ''}
- If this is a follow-up to ${yourNameText}'s previous message, acknowledge that naturally (e.g., "Just following up on the above...")
- If ${otherPersonText} sent the last message and asked a question, answer it as ${yourNameText}
- Sound like a real person, not corporate or salesy
- Use natural language, casual tone when appropriate
- Be specific and actionable
- Avoid generic phrases like "I hope this email finds you well"
- Match the tone of the conversation
${tone ? `- Tone preference: ${tone}` : ''}
${goal ? `- Try to naturally work toward this goal: ${goal}` : ''}

Return your response as a JSON object with this exact structure:
{"suggestions":["reply1","reply2","reply3"]}`;

    // Build the input for OpenAI Responses API
    // Format messages to include sender names for clarity
    const formattedMessages = messages.map(msg => {
      const senderName = msg.name || (msg.role === 'assistant' ? yourNameText : otherPersonText);
      return {
        role: msg.role,
        content: `[${senderName}]: ${msg.content}`
      };
    });
    
    const input = [
      { role: 'system', content: systemPrompt },
      ...formattedMessages,
    ];

    // Add goal/context as a user message if provided
    if (goal) {
      input.push({ 
        role: 'user', 
        content: `Goal/context: ${goal}` 
      });
    } else {
      input.push({ 
        role: 'user', 
        content: 'Goal/context: (none)' 
      });
    }

    // Final instruction to ensure JSON format and clarify whose turn it is
    input.push({
      role: 'user',
      content: `Now generate 3 message suggestions for what ${yourNameText} should write next to ${otherPersonText}. ${yourNameText} is the one sending the message, not receiving it. Return as JSON: {"suggestions":["...","...","..."]}`
    });

    // Call OpenAI Responses API
    console.log('[Server] Calling OpenAI Responses API...');
    
    const openaiResponse = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
        store: false, // Don't store conversations
        input: input
      })
    });

    if (!openaiResponse.ok) {
      const errorText = await openaiResponse.text();
      console.error('[Server] OpenAI API error:', errorText);
      throw new Error(`OpenAI API error: ${openaiResponse.status} ${errorText}`);
    }

    const openaiData = await openaiResponse.json();
    console.log('[Server] OpenAI response received');
    console.log('[Server] Full response structure:', JSON.stringify(openaiData, null, 2));

    // Extract the output text from the response
    // The Responses API structure: output[0].content[0].text
    let outputText = '';
    if (openaiData.output && Array.isArray(openaiData.output) && openaiData.output.length > 0) {
      const lastOutput = openaiData.output[openaiData.output.length - 1];
      
      // Check for content array (new API structure)
      if (lastOutput.content && Array.isArray(lastOutput.content) && lastOutput.content.length > 0) {
        const contentItem = lastOutput.content[0];
        if (contentItem.text) {
          outputText = contentItem.text;
        }
      }
      // Fallback: check for direct text property
      else if (lastOutput.text) {
        outputText = lastOutput.text;
      }
      // Fallback: check for content as string
      else if (typeof lastOutput.content === 'string') {
        outputText = lastOutput.content;
      }
    }

    // Ensure outputText is a string
    if (typeof outputText !== 'string') {
      console.error('[Server] outputText is not a string, got:', typeof outputText, outputText);
      outputText = String(outputText || '');
    }

    console.log('[Server] Raw output:', outputText);

    // Parse suggestions from the output
    let suggestions = [];

    try {
      // Try to parse as JSON first
      // Look for JSON in the output (might be wrapped in markdown code blocks)
      let jsonText = outputText;
      
      // Remove markdown code blocks if present
      const jsonMatch = outputText.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/);
      if (jsonMatch) {
        jsonText = jsonMatch[1];
      }

      const parsed = JSON.parse(jsonText);
      
      if (parsed.suggestions && Array.isArray(parsed.suggestions)) {
        suggestions = parsed.suggestions;
        console.log('[Server] Successfully parsed suggestions:', suggestions);
      } else {
        throw new Error('Invalid JSON structure');
      }

    } catch (parseError) {
      console.warn('[Server] JSON parsing failed, using fallback strategy');
      console.warn('[Server] Parse error:', parseError.message);
      
      // Fallback: Split by common delimiters and extract text
      // Try to split by numbered lists or line breaks
      // Ensure outputText is a string before splitting
      const textToSplit = String(outputText || '');
      const lines = textToSplit.split(/\n+/).filter(line => line.trim().length > 0);
      
      // Look for lines that seem like suggestions (not just labels)
      suggestions = lines
        .filter(line => {
          // Skip lines that are just numbers or labels
          return line.length > 10 && !line.match(/^[\d\.\)]+\s*$/);
        })
        .map(line => {
          // Clean up numbering, bullets, quotes
          return line
            .replace(/^[\d\.\)\-\*]+\s*/, '') // Remove numbering
            .replace(/^["']|["']$/g, '') // Remove quotes
            .trim();
        })
        .filter(line => line.length > 0)
        .slice(0, 3); // Take first 3

      // If we still don't have 3 suggestions, pad with generic ones
      while (suggestions.length < 3) {
        suggestions.push('Thanks for reaching out! Let me get back to you on this.');
      }
    }

    // Ensure we have exactly 3 suggestions
    suggestions = suggestions.slice(0, 3);
    
    // Ensure each suggestion is a string and reasonably short
    suggestions = suggestions.map(s => {
      // Convert to string if it's not already
      const text = typeof s === 'string' ? s : String(s);
      
      if (text.length > 500) {
        return text.substring(0, 497) + '...';
      }
      return text;
    });

    console.log('[Server] Returning suggestions:', suggestions);

    // Return suggestions
    res.json({
      suggestions: suggestions
    });

  } catch (error) {
    console.error('[Server] Error processing request:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString() 
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'LinkedIn AI Reply Server',
    version: '0.1.0',
    endpoints: {
      'POST /draft': 'Generate reply suggestions',
      'GET /health': 'Health check'
    }
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════╗
║   LinkedIn AI Reply Server                     ║
║   Running on http://localhost:${PORT}         ║
║                                                ║
║   Endpoints:                                   ║
║   - POST /draft  : Generate suggestions        ║
║   - GET  /health : Health check                ║
╚════════════════════════════════════════════════╝
  `);
  console.log(`[Server] OpenAI Model: ${process.env.OPENAI_MODEL || 'gpt-4.1-mini'}`);
  console.log('[Server] Ready to accept requests\n');
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n[Server] Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n[Server] Shutting down gracefully...');
  process.exit(0);
});

