/**
 * Configuration for LinkedIn AI Reply Extension
 * 
 * To use a different backend server, change the BACKEND_URL below
 */

// Default: Use Maria's Railway backend (no setup needed!)
const BACKEND_URL = 'https://linkedin-production-b0eb.up.railway.app/draft';

// To run your own backend locally for development:
// const BACKEND_URL = 'http://localhost:8787/draft';

// To deploy your own backend, change to your Railway URL:
// const BACKEND_URL = 'https://your-app.railway.app/draft';

// Make it available globally
window.LINKEDIN_AI_REPLY_CONFIG = {
  BACKEND_URL: BACKEND_URL
};

