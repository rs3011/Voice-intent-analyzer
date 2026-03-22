# Voice Intent Pipeline

A minimal Node.js pipeline that converts voice messages into structured JSON intent objects. Features a beautiful dark-mode UI with a dynamic orb-mic animation.

```
Voice → Web Speech API (browser) → Express backend → Google Gemini API → JSON output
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
# Edit .env and add your Gemini API key
```

Your `.env` file should look like:
```env
GEMINI_API_KEY=your_gemini_api_key_here
PORT=4000
ALLOWED_ORIGIN=http://localhost:3000
```

Get your API key from Google AI Studio: [aistudio.google.com](https://aistudio.google.com/)

### 3. Start the server
```bash
npm start
```

Or for development with auto-restart:
```bash
npm run dev
```

The server and beautifully animated demo UI will start at: http://localhost:4000  
The API endpoint is at:  http://localhost:4000/api/extract-intent

## Deployment (Vercel & Netlify Ready)

This application is ready for immediate serverless deployment right out-of-the box.
- **Vercel**: A `vercel.json` file is included, and `src/server.js` exports the app correctly. Just import your GitHub repository into Vercel, configure your `.env` variables, and deploy!
- **Netlify**: Easily deployable by wrapping the Express app in a Netlify function via `serverless-http`.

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

```text
voice-intent-pipeline/
├── src/
│   ├── server.js            # Express server (now Vercel-ready)
│   └── intentExtractor.js   # Gemini API integration
├── public/
│   └── index.html           # Dark-mode animated UI (served statically)
├── .env.example             # Environment template
├── vercel.json              # Vercel deployment configuration
├── package.json
└── README.md
```

## Integrating into your website

Call the backend from any frontend page:

```javascript
async function extractIntent(transcript) {
  const res = await fetch('http://your-server/api/extract-intent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transcript }),
  });
  return res.json();
}

// Example usage with Web Speech API
const recognition = new webkitSpeechRecognition();
recognition.onresult = async (event) => {
  const transcript = event.results[0][0].transcript;
  const intent = await extractIntent(transcript);
  console.log(intent);
};
recognition.start();
```
