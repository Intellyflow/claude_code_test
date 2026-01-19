# Matrix Chat Interface

A Matrix-themed chatbot landing page with a dark mode terminal aesthetic and n8n webhook integration.

## Features

- **Full Matrix Theme**: Black background with green phosphor text and CRT monitor effects
- **Animated Background**: Canvas-based Matrix rain effect with falling characters
- **Real-time Chat**: Message interface with history and auto-scrolling
- **n8n Integration**: Connect to your n8n chatbot via webhook
- **Persistent History**: Messages saved in localStorage
- **Responsive Design**: Works on desktop and mobile devices
- **Zero Build Process**: Pure HTML/CSS/JavaScript - just open and run

## Quick Start

### 1. Setup n8n Webhook

First, create a webhook in your n8n workflow that:
- Accepts POST requests with JSON payload
- Receives: `{ "message": "user text", "timestamp": 123456, "sessionId": "session_id" }`
- Returns: `{ "message": "bot response" }` or `{ "response": "bot response" }`

### 2. Configure Webhook URL

You have three options to configure your n8n webhook URL:

#### Option A: Query Parameter (Recommended for first use)
```
http://localhost:8000/index.html?webhook=https://your-n8n-instance.com/webhook/your-webhook-id
```

#### Option B: Hardcode in config.js
Edit `js/config.js` and set:
```javascript
const DEFAULT_CONFIG = {
    webhookUrl: 'https://your-n8n-instance.com/webhook/your-webhook-id',
    // ...
};
```

#### Option C: Browser Console
Open browser DevTools console and run:
```javascript
MatrixConfig.setWebhookUrl('https://your-n8n-instance.com/webhook/your-webhook-id');
```

### 3. Run the Application

#### Using Python
```bash
cd /Users/harun/Desktop/claude\ test
python3 -m http.server 8000
```
Then open: `http://localhost:8000`

#### Using Node.js
```bash
cd /Users/harun/Desktop/claude\ test
npx http-server -p 8000
```
Then open: `http://localhost:8000`

#### Using VS Code Live Server
1. Install "Live Server" extension
2. Right-click `index.html`
3. Select "Open with Live Server"

#### Direct File Access
Simply open `index.html` in your browser (some features may require a web server).

## File Structure

```
/Users/harun/Desktop/claude test/
├── index.html              # Main HTML with Matrix CSS styling
├── js/
│   ├── config.js           # Configuration and storage management
│   ├── matrix-rain.js      # Canvas animation for Matrix rain effect
│   ├── webhook.js          # n8n webhook communication
│   └── chat.js             # Chat UI and message handling
└── README.md               # This file
```

## Usage

### Sending Messages
1. Type your message in the input field
2. Press Enter or click "TRANSMIT"
3. Your message appears immediately
4. Bot response appears after webhook processes the request

### Keyboard Shortcuts
- **Ctrl/Cmd + L**: Clear all messages (with confirmation)
- **Ctrl/Cmd + K**: Focus message input field
- **Enter**: Send message

### Browser Console Commands

```javascript
// Check webhook URL
MatrixConfig.getWebhookUrl()

// Set webhook URL
MatrixConfig.setWebhookUrl('https://your-webhook-url.com')

// Clear chat history
MatrixConfig.clearChatHistory()

// Clear all stored data
MatrixConfig.clearAllData()

// Send a test message
MatrixChat.sendMessage('Hello!')

// Test webhook connection
MatrixWebhook.testConnection()
```

## n8n Webhook Setup Guide

### Example n8n Workflow

1. **Webhook Node**
   - Method: POST
   - Path: `chatbot` (or your custom path)
   - Response Mode: "Respond to Webhook"

2. **Function Node** (Process message)
   ```javascript
   // Get user message
   const userMessage = $json.message;
   const sessionId = $json.sessionId;

   // Your chatbot logic here
   let botResponse = "I received: " + userMessage;

   // Return response
   return {
       message: botResponse
   };
   ```

3. **Respond to Webhook Node**
   - Response Code: 200
   - Body: `{{ $json }}`

### Expected Request Format

The chat interface sends:
```json
{
  "message": "User's message text",
  "timestamp": 1234567890,
  "sessionId": "session_abc123"
}
```

### Expected Response Format

Your n8n workflow should return one of these formats:

**Format 1** (Recommended):
```json
{
  "message": "Bot's response text"
}
```

**Format 2**:
```json
{
  "response": "Bot's response text"
}
```

**Format 3**:
```json
{
  "text": "Bot's response text"
}
```

**Format 4**:
```json
{
  "data": {
    "message": "Bot's response text"
  }
}
```

## Customization

### Change Colors
Edit the CSS in `index.html`:
```css
/* Current Matrix green */
color: #00ff00;
background: #000000;

/* Example: Blue terminal */
color: #00aaff;
background: #000000;
```

### Adjust Matrix Rain Speed
Edit `js/matrix-rain.js`:
```javascript
const CONFIG = {
    fontSize: 16,       // Character size
    speed: 50,          // Lower = faster (default: 50)
    fadeSpeed: 0.05     // Opacity fade rate
};
```

### Change Message Bubble Style
Edit the CSS in `index.html` under `.message.user .message-content` and `.message.bot .message-content`

### Modify Request Timeout
Edit `js/config.js`:
```javascript
const DEFAULT_CONFIG = {
    requestTimeout: 30000  // 30 seconds (in milliseconds)
};
```

## Troubleshooting

### Webhook Not Configured
**Error**: `[ERROR] Webhook URL not configured`

**Solution**: Add webhook URL via query parameter:
```
?webhook=https://your-n8n-instance.com/webhook/your-id
```

### Network Error
**Error**: `[ERROR] Network error - check your connection and webhook URL`

**Possible causes**:
- Incorrect webhook URL
- n8n instance not running
- CORS issues (n8n needs to allow your domain)
- Network/firewall blocking the request

**Solution**:
1. Verify webhook URL is correct
2. Test webhook with curl:
   ```bash
   curl -X POST https://your-webhook-url.com \
     -H "Content-Type: application/json" \
     -d '{"message":"test","timestamp":123,"sessionId":"test"}'
   ```
3. Check n8n CORS settings

### Connection Timeout
**Error**: `[ERROR] Connection timeout`

**Cause**: n8n workflow taking too long to respond (>30 seconds)

**Solution**:
- Optimize your n8n workflow
- Increase timeout in `js/config.js`

### Invalid Response Format
**Error**: `[ERROR] Invalid response from server`

**Cause**: n8n returning unexpected format

**Solution**: Ensure your n8n workflow returns `{ "message": "response text" }`

### CORS Issues
If you're getting CORS errors, your n8n instance needs to allow requests from your domain.

In n8n environment variables, set:
```
N8N_CORS_ORIGIN=*
```
Or specify your domain:
```
N8N_CORS_ORIGIN=http://localhost:8000
```

## Features Explained

### Matrix Rain Effect
- Canvas-based animation with Japanese katakana characters
- Random character generation and fading
- Variable column speeds for authentic look
- Performance optimized for mobile

### CRT Monitor Effects
- Scan lines overlay (2px repeating pattern)
- Text glow with multiple shadows
- Blinking cursor animation
- Subtle screen flicker effect

### Message History
- Stored in localStorage (persists across page refreshes)
- Limited to last 100 messages
- Session ID tracks conversation context

### Auto-Retry Logic
- Automatic retry on network errors
- Max 3 attempts with 2-second delay
- User-friendly error messages

## Browser Support

- Chrome/Edge: ✅ Full support
- Firefox: ✅ Full support
- Safari: ✅ Full support
- Mobile browsers: ✅ Responsive design

## License

This project is open source and available for personal and commercial use.

## Credits

Built with plain HTML, CSS, and JavaScript - no frameworks required.
Matrix rain effect inspired by The Matrix (1999).
