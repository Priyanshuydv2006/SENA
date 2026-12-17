module.exports = (req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify({ ready: Boolean(process.env.GEMINI_API_KEY && process.env.SENA_PASSCODE) }));
};
