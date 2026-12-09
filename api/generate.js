// Tries each free AI image service in order. If one fails or hits its free limit,
// it is skipped for 10 minutes and the next one is tried. Add new services to PROVIDERS.
const COOLDOWN_MS = 10 * 60 * 1000, TIMEOUT_MS = 12000;
const until = {}; // provider name -> time it can be tried again (best effort between calls)

const PROVIDERS = [
  { name: 'pollinations', key: process.env.POLLINATIONS_API_KEY,
    call: (p, key) => fetch(`https://gen.pollinations.ai/image/${encodeURIComponent(p)}?model=flux&width=512&height=512&nologo=true`,
      { headers: { Authorization: `Bearer ${key}` } }) },
  { name: 'huggingface', key: process.env.HF_TOKEN,
    call: (p, key, signal) => fetch('https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell',
      { method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ inputs: p }) }) },
];

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const prompt = String((req.body && req.body.prompt) || '').slice(0, 200);
  if (!prompt) return res.status(400).json({ error: 'prompt required' });
  for (const p of PROVIDERS) {
    if (!p.key || (until[p.name] || 0) > Date.now()) continue;
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
    try {
      const r = await p.call(prompt, p.key, ctl.signal);
      const type = r.headers.get('content-type') || '';
      if (!r.ok || !type.startsWith('image/')) throw new Error(`status ${r.status}`);
      const buf = Buffer.from(await r.arrayBuffer());
      return res.status(200).json({ image: `data:${type};base64,${buf.toString('base64')}`, provider: p.name });
    } catch (e) {
      until[p.name] = Date.now() + COOLDOWN_MS; // free limit or error: skip for a while
    } finally { clearTimeout(timer); }
  }
  res.status(503).json({ fallback: true, error: 'No AI service available right now' });
};
