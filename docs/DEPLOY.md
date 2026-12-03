# Deploy

Each app is a static site and its own Vercel project. The repo root is not the deploy root.

| Vercel project root | Site |
| --- | --- |
| `apps/candidate` | Role Desk |
| `apps/employer-a` | Harborline Studio |
| `apps/employer-b` | Fieldnote Labs |

Framework preset: Other. Build command: empty. Output directory: `.` (the project root you set above). No environment variables are required. Do not put an API key in the project.

`vercel.json` in each app sends `Access-Control-Allow-Origin: *` on:

- `agent-manifest.json`
- the network JSON (`desk.network.json`, `harborline_careers.network.json`, or `fieldnote_careers.network.json`)
- `links.json`
- `agent-mcp.json`
- `.well-known/nsdeploy.json` and `.well-known/nsdeploy-agent.json`
- `jobs.json` on the two employer apps

`runtime/sandbox-worker.js` is served with:

```text
Content-Security-Policy: default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'
```

Do not send `X-Frame-Options` or a `frame-ancestors` policy that blocks `bridge/action-bridge.html`. Other agent sites load that page in a frame.

## Wire the three public origins

The committed partner URLs are loopback addresses so `check_partner.mjs` can pass on one machine. Before the public demo, point them at the three HTTPS origins and rebuild:

```shell
node scripts/wire-partners.mjs \
  --desk https://YOUR-DESK.vercel.app \
  --harborline https://YOUR-HARBORLINE.vercel.app \
  --fieldnote https://YOUR-FIELDNOTE.vercel.app
```

That rewrites the desk's partner tools, `link_labels` and `allowed_peers`, the employer `origin` values (role links and `jobs.json`), and the employer apply-window caller list (the desk origin only). Then it rebuilds the network files. Commit that result, or run it in the deploy checkout, and redeploy all three. The tool names stay `harborline_careers` and `fieldnote_careers` as long as those path names stay the same. The network URL is the origin plus that name, for example `https://YOUR-HARBORLINE.vercel.app/harborline_careers`.

Use HTTPS. Redirect any extra host name (`www`) to the one the partners name, so a call back to this site is the same origin.

## Check a deployed partner

```shell
node vendor/agentify-website/scripts/check_partner.mjs https://YOUR-HARBORLINE.vercel.app/harborline_careers --origin https://YOUR-DESK.vercel.app
node vendor/agentify-website/scripts/check_partner.mjs https://YOUR-FIELDNOTE.vercel.app/fieldnote_careers --origin https://YOUR-DESK.vercel.app
node vendor/agentify-website/scripts/check_partner.mjs https://YOUR-DESK.vercel.app/desk
```

## Model access

Visitors bring a key. Otari and OpenRouter both have a connect button in **⚙ AI model settings**. The key is stored in the browser for that origin and is attached only to model requests. It is not written into the manifest, the network, a partner request, or this repo.

A publisher-funded router is possible later with a same-origin proxy. This demo does not include one, because a static site cannot hide a key. See the agentify skill's notes on `llm_router.publisher_funded` if you add one.

## Generated career sites

A folder from the careers kit is also a Vercel project. Deploy that folder on its own. Its `vercel.json` already allows cross-origin reads of the public agent files.
