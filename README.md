# Google AI Voice Generator

A mobile-friendly Portuguese text-to-speech web app powered by Google's Gemini TTS API.

## Features

- Convert text into natural-sounding speech.
- Choose from Gemini's built-in voices.
- Choose Portuguese (Portugal), Portuguese (Brazil), English, Spanish or French.
- Select a narration style or emotion.
- Listen to the generated audio and download the WAV file.
- Keep the Gemini API key on the server, never in browser code.

## Requirements

- Node.js 20 or newer.
- A Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey).
- A hosting service that supports Node.js (Render is one option).

## Run locally

1. Clone this repository.
2. Install dependencies with `npm install`.
3. Set the environment variable `GEMINI_API_KEY` to your private Google AI Studio key.
4. Optionally set `GEMINI_TTS_MODEL` to `gemini-3.8-flash-tts`.
5. Start the app with `npm start`.
6. Open `http://localhost:3000`.

Do not paste your API key into source files or commit a `.env` file. The `.gitignore` file excludes it.

## Deploy on Render

1. Sign in to [Render](https://render.com/) and create a new **Web Service** from this GitHub repository.
2. Render should detect the included `render.yaml` configuration.
3. In the service's Environment settings, add `GEMINI_API_KEY` with your private key.
4. Deploy the service and open its generated public URL.

The key must be entered in the hosting provider's private environment-variable settings. Never put it in GitHub, screenshots, or the browser.

## API

- `GET /api/health` — reports whether the server has a key configured and which TTS model it uses.
- `POST /api/speech` — accepts `text`, `voice`, `style` and `language`; returns base64 audio data and its MIME type.

The backend uses Google's Gemini TTS Interactions API on `v1beta`. See the [official speech generation documentation](https://ai.google.dev/gemini-api/docs/speech-generation).

## Important

Google API usage may be subject to quotas, availability, and billing. The app has not yet been deployed or tested against your private API key. Configure the key on the server and make a test generation before relying on it for production.
