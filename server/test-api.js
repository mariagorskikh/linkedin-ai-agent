/**
 * Simple test script to verify the backend API is working
 * Usage: node test-api.js
 */

// Test Scenario 1: Maria wants to follow up on her own outreach message
const testPayload = {
  messages: [
    { role: "assistant", content: "Hi Dave, hope all is well! I saw your post about the new product launch and it looks really exciting. I'd love to learn more about your go-to-market strategy.", name: "Maria Gorskikh" }
  ],
  goal: "book a call next week",
  tone: "concise, human, not salesy",
  yourName: "Maria Gorskikh",
  otherPersonName: "Dave Miller"
};

// Test Scenario 2: Dave responded, now Maria wants to reply
const testPayload2 = {
  messages: [
    { role: "assistant", content: "Hi Dave! I saw your post about the new product launch. Looks exciting!", name: "Maria Gorskikh" },
    { role: "user", content: "Thanks Maria! Yeah, we've been working on it for months. Really proud of the team.", name: "Dave Miller" },
    { role: "assistant", content: "That's awesome! I'd love to learn more about how you approached it.", name: "Maria Gorskikh" },
    { role: "user", content: "Would be happy to share! When are you free for a quick call?", name: "Dave Miller" }
  ],
  goal: "book a call next week",
  tone: "concise, human, not salesy",
  yourName: "Maria Gorskikh",
  otherPersonName: "Dave Miller"
};

async function testBackend() {
  console.log('🧪 Testing LinkedIn AI Reply Backend...\n');
  
  // Test Scenario 1: Follow-up message
  console.log('📤 TEST 1: Maria following up on her own message');
  console.log('Scenario: Maria sent an outreach, wants to send a follow-up\n');
  
  try {
    console.log('Payload:', JSON.stringify(testPayload, null, 2));
    console.log('');

    const response = await fetch('http://localhost:8787/draft', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(testPayload)
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Server error: ${response.status} ${error}`);
    }

    const data = await response.json();
    
    console.log('✅ Success! Received suggestions:\n');
    data.suggestions.forEach((suggestion, index) => {
      const labels = ['SHORT', 'WARM', 'DIRECT'];
      console.log(`${labels[index]}:`);
      console.log(`  "${suggestion}"`);
      console.log('');
    });

    console.log('---\n');
    
    // Test Scenario 2: Reply to Dave's response
    console.log('📤 TEST 2: Maria replying to Dave\'s response');
    console.log('Scenario: Dave asked when Maria is free for a call\n');
    
    const response2 = await fetch('http://localhost:8787/draft', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(testPayload2)
    });

    if (!response2.ok) {
      const error = await response2.text();
      throw new Error(`Server error: ${response2.status} ${error}`);
    }

    const data2 = await response2.json();
    
    console.log('✅ Success! Received suggestions:\n');
    data2.suggestions.forEach((suggestion, index) => {
      const labels = ['SHORT', 'WARM', 'DIRECT'];
      console.log(`${labels[index]}:`);
      console.log(`  "${suggestion}"`);
      console.log('');
    });

    console.log('🎉 Backend is working correctly!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.log('\nTroubleshooting:');
    console.log('1. Make sure the server is running: npm start');
    console.log('2. Check that your .env file has a valid OPENAI_API_KEY');
    console.log('3. Verify the server is on port 8787');
    process.exit(1);
  }
}

testBackend();
