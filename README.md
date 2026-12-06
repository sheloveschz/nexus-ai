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
