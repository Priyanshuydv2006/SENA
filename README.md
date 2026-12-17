# SENA

Voice tutor website on Vercel: live call (Gemini Live), demo lesson and offline practice.

Vercel environment variables: `GEMINI_API_KEY` (from https://aistudio.google.com/apikey) and `SENA_PASSCODE`.
Optional: `GEMINI_LIVE_MODEL` (default `gemini-3.8-live`). Redeploy after changing them. Never commit a key.

`public/sdk.js` is @google/genai 3.11.1 (web build) bundled with esbuild.
