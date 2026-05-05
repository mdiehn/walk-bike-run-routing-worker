# Walk Bike Run Routing Worker

Tiny Cloudflare Worker proxy for OpenRouteService / HEIGIT routing.

The frontend calls this Worker instead of calling ORS directly, so the ORS API key is not exposed in browser code.

## Endpoints

Health check:

```text
GET /health
```

Route request:
```text
POST /route?profile=cycling-regular
```

The body is passed through to ORS, for example:
```json
{
  "coordinates": [
    [-72.251, 43.644],
    [-72.260, 43.650]
  ]
}
```

## Secret
Set this in Cloudflare, not in the repo!
```text
ORS_API_KEY
```

## Local dev
Create a local .dev.vars file:
```text
ORS_API_KEY=your_key_here
```
Then run:
```text
npm install
npm run dev
```

Then in Cloudflare Git setup, point it at this repo. For build/deploy command, use:

```sh
npm run deploy
```

Do not commit the ORS key. Use Cloudflare’s secret setting for ORS_API_KEY.
