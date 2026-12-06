# NEXUS AI

NEXUS AI is a hybrid AI workspace: a custom web experience with a backend that can route requests to external and self-hosted language models.

## Current status

**Preview 0.2** — responsive chat interface connected to the Pollinations Classic text API. The free anonymous endpoint is rate-limited and may be unavailable or change without notice; it is not an OpenAI or ChatGPT API.

## Run locally

Open `index.html` in a browser or serve the repository root with any static web server.

## Planned architecture

- Frontend: responsive web chat
- Backend: Python + FastAPI
- Model gateway: provider adapters and model selection
- Memory: user-controlled conversation and preference storage
- Tools: web search, vision, code assistance and project workflows

## Security

Never put provider API keys in frontend code or commit them to this repository. Store secrets as backend environment variables.

## Roadmap

1. Chat UI and responsive layout
2. Replace the temporary public endpoint with a secure, configurable model gateway
3. Add provider selection and optional user-managed API connections
4. Conversation persistence and memory controls
5. Tool integrations and voice

## Offline-first mobile foundation

The project now includes an installable PWA shell:
- `manifest.webmanifest` and `icon.svg` provide app metadata and icon.
- `sw.js` caches the application shell for repeat visits without a network connection.
- Chat messages are saved locally in the browser on the current device. 
- When online, chat requests are sent to the free, rate-limited Pollinations Classic API without an API key. Do not send passwords, personal details, or confidential information. 
- Offline mode saves messages but cannot generate AI replies.
- The interface shows whether the device is online or offline.

### Install on iPhone

1. Open the deployed NEXUS AI website in Safari while online.
2. Tap Share, then **Add to Home Screen**.
3. Open NEXUS AI from the Home Screen once while online so the app shell can be cached.
4. After that, the cached interface and locally saved chat can be opened without internet.

**Important:** this milestone makes the interface and conversation history available offline. It does not yet run a language model offline. The next milestone is a small on-device model with a hardware capability check and a graceful fallback when the phone cannot run it. Model files must be downloaded while online first.
