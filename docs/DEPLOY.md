# Deploy

Each app is a static site and its own Vercel project. The repo root is not the deploy root.

| Vercel project root | Site | Live URL |
| --- | --- | --- |
| `apps/candidate` | Role Desk | https://role-desk-six.vercel.app |
| `apps/employer-a` | Harborline Studio | https://harborline-careers.vercel.app |
| `apps/employer-b` | Fieldnote Labs | https://fieldnote-careers.vercel.app |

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

## Wired origins

The committed networks already call the live origins:

- Desk `allowed_peers`: `https://harborline-careers.vercel.app` and `https://fieldnote-careers.vercel.app`
- Partner tools: `https://harborline-careers.vercel.app/harborline_careers` and `https://fieldnote-careers.vercel.app/fieldnote_careers`
- Employer apply windows accept only `https://role-desk-six.vercel.app`

A push to `main` redeploys all three through the Vercel Git integration. If an origin changes, run:

```shell
node scripts/wire-partners.mjs \
  --desk https://role-desk-six.vercel.app \
  --harborline https://harborline-careers.vercel.app \
  --fieldnote https://fieldnote-careers.vercel.app
```

That rewrites the desk's partner tools, `link_labels` and `allowed_peers`, the employer `origin` values (role links and `jobs.json`), and the employer apply-window caller list (the desk origin only). Then it rebuilds the network files. The tool names stay `harborline_careers` and `fieldnote_careers` as long as those path names stay the same.

Use HTTPS. Redirect any extra host name (`www`) to the one the partners name, so a call back to this site is the same origin.

## Check a deployed partner

```shell
node vendor/agentify-website/scripts/check_partner.mjs https://harborline-careers.vercel.app/harborline_careers --origin https://role-desk-six.vercel.app
node vendor/agentify-website/scripts/check_partner.mjs https://fieldnote-careers.vercel.app/fieldnote_careers --origin https://role-desk-six.vercel.app
node vendor/agentify-website/scripts/check_partner.mjs https://role-desk-six.vercel.app/desk
node vendor/agentify-website/scripts/check_partner.mjs https://harborline-careers.vercel.app/harborline_careers
node vendor/agentify-website/scripts/check_partner.mjs https://fieldnote-careers.vercel.app/fieldnote_careers
```

## Model access

Visitors bring a key. Otari and OpenRouter both have a connect button in **⚙ AI model settings**. The key is stored in the browser for that origin and is attached only to model requests. It is not written into the manifest, the network, a partner request, or this repo.

A publisher-funded router is possible later with a same-origin proxy. This demo does not include one, because a static site cannot hide a key. See the agentify skill's notes on `llm_router.publisher_funded` if you add one.

## Generated career sites

A folder from the careers kit is also a Vercel project. Deploy that folder on its own. Its `vercel.json` already allows cross-origin reads of the public agent files.
