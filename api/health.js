module.exports = (req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify({ ready: Boolean(process.env.ELEVENLABS_API_KEY && process.env.SENA_PASSCODE) }));
};
