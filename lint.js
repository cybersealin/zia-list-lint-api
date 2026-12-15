// ZIA URL List Linter API (Vercel serverless function)
// POST /api/lint  with JSON: { "urls": ["https://Example.com/a?x=1", "example.com/a"] }
// or:             { "text": "line1\nline2" }

const HOST = /^\.?([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;
const MAX_LINES = 5000;

function normalize(entry) {
  let e = String(entry).trim();
  if (e === '' || e[0] === '#') return null;
  e = e.replace(/^[a-z][a-z0-9+.\-]*:\/\//i, '').split(/[?#]/)[0];
  const [rawHost, ...rest] = e.split('/');
  const host = rawHost.toLowerCase().replace(/:\d{1,5}$/, '');
  const path = rest.join('/').replace(/\/+$/, '');
  if (!HOST.test(host)) throw new Error('Invalid host: ' + host);
  return path ? host + '/' + path : host;
}

function lint(lines) {
  const valid = [], invalid = [], duplicates = [], seen = new Set();
  lines.forEach((raw, i) => {
    let clean;
    try { clean = normalize(raw); }
    catch (err) { invalid.push({ line: i + 1, entry: String(raw).trim(), reason: err.message }); return; }
    if (clean === null) return;
    if (seen.has(clean)) { duplicates.push(clean); return; }
    seen.add(clean);
    valid.push(clean);
  });
  return { valid, invalid, duplicates };
}

module.exports = (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();

  if (req.method !== 'POST') {
    return res.status(200).json({
      name: 'ZIA URL List Linter API',
      usage: 'POST /api/lint with JSON {"urls": [...]} or {"text": "one entry per line"}',
      about: 'Cleans and de-duplicates URL lists before import into Zscaler Internet Access (ZIA) custom URL categories.',
      more: 'https://www.thecyberseal.com/services/zscaler'
    });
  }

  const body = req.body || {};
  let lines = [];
  if (Array.isArray(body.urls)) lines = body.urls;
  else if (typeof body.text === 'string') lines = body.text.split('\n');
  else return res.status(400).json({ error: 'Send "urls" (array) or "text" (string).' });

  if (lines.length > MAX_LINES) {
    return res.status(413).json({ error: 'Too many entries. Maximum is ' + MAX_LINES + '.' });
  }

  const result = lint(lines);
  return res.status(200).json({
    counts: { valid: result.valid.length, invalid: result.invalid.length, duplicates: result.duplicates.length },
    ...result
  });
};
