# EVC API Proxy (Cloudflare Worker)

Your production server cannot reach `evc.de` directly — calls hang for
5 minutes and return HTML instead of JSON. This proxy fixes that by
routing EVC API calls through Cloudflare's network.

## One-time setup (~10 minutes)

### 1. Create a Cloudflare account
- Go to https://dash.cloudflare.com/sign-up (free).

### 2. Create the Worker
- In the dashboard: **Workers & Pages → Create → Create Worker**.
- Name it something like `evc-proxy`.
- Click **Deploy** (it deploys the default hello-world).
- Click **Edit code**, delete everything, paste the entire contents
  of `evc-proxy.js`, and click **Save and Deploy**.

### 3. Set the proxy secret in the Worker
- Generate a long random string. For example, in your terminal:
  ```
  openssl rand -hex 32
  ```
- In the Worker page: **Settings → Variables and Secrets → Add
  variable**.
  - Name: `PROXY_SECRET`
  - Value: the random string from above
  - Type: **Secret** (encrypted)
- Click **Deploy**.

### 4. Copy your Worker URL
- It looks like `https://evc-proxy.<your-subdomain>.workers.dev`.

### 5. Configure your app (Replit Secrets)
In your Replit project, open **Secrets** and add:

| Key                | Value                                                                            |
| ------------------ | -------------------------------------------------------------------------------- |
| `EVC_API_BASE`     | `https://evc-proxy.<your-subdomain>.workers.dev/services/api_resellercredits2.asp` |
| `EVC_PROXY_SECRET` | the same random string you used for `PROXY_SECRET`                               |

### 6. Redeploy your app
That's it. The next EVC call will go through the Worker. If it
succeeds you'll see normal JSON responses in your admin EVC page.
If it still fails, deployment logs will show the exact upstream
status and body snippet.

## Rolling back
If you ever want to go back to direct calls, simply remove the
`EVC_API_BASE` Replit Secret. The code falls back to calling
`evc.de` directly.

## Security notes
- Credentials still travel only over HTTPS, end-to-end.
- The `x-proxy-auth` header prevents random people from using your
  Worker as an open relay.
- The Worker only forwards to `/services/api_resellercredits2.asp`
  on `evc.de` — nothing else.
