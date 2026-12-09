# Funny Face

Live funny face effects + auto-recorded short clips, free and on-device. Optional AI images with automatic fallback between free services.

## Deploy
1. Push this folder to a GitHub repo.
2. In Vercel: Add New > Project > import the repo > Deploy (no build settings needed).
3. Open the Vercel URL in Chrome on Android > menu > Add to Home screen.

## Optional AI images (free keys)
In Vercel > Project > Settings > Environment Variables add either or both:
- `POLLINATIONS_API_KEY` (from enter.pollinations.ai)
- `HF_TOKEN` (free token from huggingface.co)

Services are tried in order; if one hits its free limit it is skipped for 10 minutes. With no keys, the app still works (live effects + clips). Service URLs and free limits change, so check each service's docs if images stop appearing. Edit `api/generate.js` to add more.

## Notes
- Tap "Start camera" once (Android requires it). Everything after is automatic.
- Clips are WebM; tap a clip to save it.
