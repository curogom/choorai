# React + Hono on Workers

Optional local exercise. Keep the main Pages deployment separate. Use Node 24 LTS, npm and system CA certificates. In a minimal Debian container, install ca-certificates first. No Cloudflare credentials are needed.

```sh
cd examples/workers-health
npm ci
npm test
npm run build
npm run preview
```

Open the printed Local address. Check that React renders, press **Check API** and look for **API OK**. On the same origin, open `/api/health` for HTTP 200 with `{"ok":true}` and `/api/missing` for HTTP 404. The Vite plugin runs the Worker in local workerd. Its 1.x line reads wrangler.jsonc and routes /api/* before the SPA fallback. Use `npm run dev` for editing or rebuild and restart preview after changes.

Stop with Ctrl+C. Only the local node_modules, dist and .wrangler directories are disposable. The example does not deploy. Direct static requests are free and Workers Free has daily request and CPU limits. Check [pricing](https://developers.cloudflare.com/workers/platform/pricing/) before any public deployment.

한국어 가이드와 비용 안내는 Choorai의 배포 가이드 → Workers Static Assets에서 볼 수 있습니다. 기존 Pages 서비스나 키는 필요 없습니다.
