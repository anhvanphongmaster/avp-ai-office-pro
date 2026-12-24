# AVP AI OFFICE — local AI chat test

## Run locally (Windows)
1. Install Node.js 20 or newer.
2. Create an OpenAI API key in the OpenAI API Platform. ChatGPT Pro subscription does not include API usage credits.
3. Copy `.env.example` to `.env` and replace the placeholder with your API key.
4. Double-click `START-LOCAL.bat`.
5. Open http://127.0.0.1:4173 and press **Hỏi AI**.

The API key is read by the local Node server from the environment file. It is never sent to browser JavaScript or committed to Git when `.env` is used.

This is a minimal local proof-of-connection, not a deployed multi-user service. GitHub Pages cannot execute `server.mjs`; the site must be opened through the local server for the chat to work.

The chat endpoint uses OpenAI Responses API: https://developers.openai.com/api/reference/resources/responses/methods/create
