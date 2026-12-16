# SENA on Vercel

Upload these files to a GitHub repository, import it in Vercel (framework preset: Other, no build command), and add
environment variables `ELEVENLABS_API_KEY` and `SENA_PASSCODE` (optional: `SENA_AGENT_ID`). Redeploy after changing them.
Demo and Practice work without them. Never commit a key.
`public/sdk.js` is @elevenlabs/client 1.43.0, pre-bundled.
