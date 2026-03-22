# Voice Intent Pipeline

A minimal Node.js pipeline that converts voice messages into structured JSON intent objects.

```
Voice → Web Speech API (browser) → Express backend → Claude API → JSON output
```

## Output example

```json
{
  "intent": "reminder",
  "message": "take medicine",
  "time": "8 PM",
  "date": null,
  "contact": null,
  "location": null,
  "confidence": "high",
  "transcript": "Remind me to take medicine at 8 PM"
}
```

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
# Edit .env and add your Anthropic API key
```

Your `.env` file:
```
ANTHROPIC_API_KEY=sk-ant-your-key-here
PORT=4000
ALLOWED_ORIGIN=http://localhost:3000
```

Get your API key from: https://console.anthropic.com

### 3. Start the server
```bash
npm start
```

Or for development with auto-restart:
```bash
npm run dev
```

Server starts at: http://localhost:4000

The demo UI is served at: http://localhost:4000
The API endpoint is at:  http://localhost:4000/api/extract-intent

## API Reference

### POST /api/extract-intent

**Request:**
```json
{
  "transcript": "Remind me to call John at 3 PM tomorrow"
}
```

**Response:**
```json
{
  "intent": "reminder",
  "message": "call John",
  "time": "3 PM",
  "date": "tomorrow",
  "contact": "John",
  "location": null,
  "confidence": "high",
  "transcript": "Remind me to call John at 3 PM tomorrow"
}
```

**Supported intents:** `reminder`, `alarm`, `todo`, `call`, `message`, `search`, `weather`, `navigation`, `timer`, `unknown`

### GET /api/health
```json
{ "status": "ok", "timestamp": "..." }
```

## Project structure

```
voice-intent-pipeline/
├── src/
│   ├── server.js            # Express server + routes
│   └── intentExtractor.js   # Claude API integration
├── public/
│   └── index.html           # Demo UI (served by Express)
├── .env.example
├── package.json
└── README.md
```

## Integrating into your website

Call the backend from any page:

```javascript
async function extractIntent(transcript) {
  const res = await fetch('http://your-server/api/extract-intent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transcript }),
  });
  return res.json();
}

// Use with Web Speech API
const recognition = new webkitSpeechRecognition();
recognition.onresult = async (event) => {
  const transcript = event.results[0][0].transcript;
  const intent = await extractIntent(transcript);
  console.log(intent);
};
recognition.start();
```

## Upgrading voice input to Whisper

For better accuracy (especially non-English or noisy environments), replace the
Web Speech API with OpenAI Whisper. Add `multer` to accept audio uploads:

```javascript
// In server.js, add a /api/transcribe endpoint
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });

app.post('/api/transcribe', upload.single('audio'), async (req, res) => {
  // Forward req.file.buffer to OpenAI Whisper API
  // Then call extractIntent() with the result
});
```
