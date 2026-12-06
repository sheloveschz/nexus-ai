# NEXUS AI

NEXUS AI is a hybrid AI workspace: a custom web experience with a backend that can route requests to external and self-hosted language models.

## Current status

**Preview 0.1** — responsive chat interface scaffold. The current chat is a UI preview and does not call a language model yet.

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
2. FastAPI backend and secure model gateway
3. Real model integration
4. Conversation persistence and memory controls
5. Tool integrations and voice

## Offline-first mobile foundation

The project now includes an installable PWA shell:
- `manifest.webmanifest` and `icon.svg` provide app metadata and icon.
- `sw.js` caches the application shell for repeat visits without a network connection.
- Chat messages are saved locally in the browser on the current device.
- The interface shows whether the device is online or offline.

### Install on iPhone

1. Open the deployed NEXUS AI website in Safari while online.
2. Tap Share, then **Add to Home Screen**.
3. Open NEXUS AI from the Home Screen once while online so the app shell can be cached.
4. After that, the cached interface and locally saved chat can be opened without internet.

**Important:** this milestone makes the interface and conversation history available offline. It does not yet run a language model offline. The next milestone is a small on-device model with a hardware capability check and a graceful fallback when the phone cannot run it. Model files must be downloaded while online first.
