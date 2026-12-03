# Role Desk

Role Desk is a candidate-owned hiring desk on the [open agentic web](https://github.com/cognizant-ai-labs/agentic-web). A front desk, a matcher and a packet agent run in the browser. After you agree on a consent card, the desk asks two fictional employer sites about public roles. Your name, email and phone stay on the desk. An application, if you ask for one, opens in the employer's own window, where you type those details.

Live sites:

- Role Desk: https://role-desk-six.vercel.app/ (network https://role-desk-six.vercel.app/desk)
- Harborline Studio: https://harborline-careers.vercel.app/ (network https://harborline-careers.vercel.app/harborline_careers)
- Fieldnote Labs: https://fieldnote-careers.vercel.app/ (network https://fieldnote-careers.vercel.app/fieldnote_careers)

The demo question:

> Find me a mid-level frontend role, remote or Lagos, that accepts a portfolio instead of a degree.

## Quick start

Node.js 22 or newer.

```shell
npm test
npm run check
```

Three local sites, each on its own host name so a saved model key is not shared:

```shell
npm run serve:desk
npm run serve:harborline
npm run serve:fieldnote
```

For a local check, open the desk at http://127.0.0.1:8080/ . Harborline Studio is http://localhost:8081/ . Fieldnote Labs is http://[::1]:8082/ . The published networks call the live HTTPS origins above, so a local desk still asks the deployed employers.

1. Choose **Load sample brief**. That fills a mid-level frontend search for remote or Lagos, with a portfolio instead of a degree. It does not fill a name, email or phone.
2. Open **⚙ AI model settings**. Hosted Otari is the default router (`https://api.otari.ai/api/v1`, model `alibaba/qwen3.8-flash`). You can use **Connect with Otari**, **Connect with OpenRouter**, or another OpenAI-compatible provider. The key stays in this browser and is sent only to the router you pick.
3. Paste the demo question. Allow the consent card for each employer. The card shows the request. It should be the role and constraints only.
4. Ask the desk to keep the shortlist, draft a packet, and file it. Filing stays on this desk.
5. Ask it to apply to the top match. The employer window opens. Type the details there. The chat gets a reference and the role, not those details.

When you are done, choose **Delete setup** under Advanced settings and close the tab. On `localhost` and `127.0.0.1` the runtime also keeps the key in a cookie, which is why the three sites use different host names.

The page still works if the assistant fails to load. Your messages, and the page data the assistant reads, go to the provider you choose. Nothing in this demo is a real application.

## What is in the repo

| Path | What it is |
| --- | --- |
| `apps/candidate` | Role Desk. Network `desk`, front agent `front_desk`, specialists `matcher` and `packet`. |
| `apps/employer-a` | Harborline Studio careers. Network `harborline_careers`. |
| `apps/employer-b` | Fieldnote Labs careers. Network `fieldnote_careers`. |
| `packages/careers-kit` | CLI that turns a public Greenhouse or Workable board into a conforming career site. |
| `vendor/agentify-website` | The agentify-website skill (runtime, build, check), unchanged. |
| `docs/` | Devpost text, a two-minute demo script, compliance notes, deploy steps. |

Each site publishes `agent-manifest.json`, `<network>.network.json`, `links.json`, `agent-mcp.json`, `.well-known/nsdeploy.json`, `.well-known/nsdeploy-agent.json`, `runtime/`, `site-actions.js` and `bridge/`. The bridge is what another agent site loads. Harborline and Fieldnote share job search with every caller and share the demo apply only with `https://role-desk-six.vercel.app`. Role Desk shares a public description, not the brief. Its `allowed_peers` are the two employer origins.

Network URLs:

- https://role-desk-six.vercel.app/desk
- https://harborline-careers.vercel.app/harborline_careers
- https://fieldnote-careers.vercel.app/fieldnote_careers

See [docs/DEPLOY.md](docs/DEPLOY.md).

## Careers kit

```shell
npm run kit -- --board https://boards-api.greenhouse.io/v1/boards/gitlab/jobs --out /tmp/gitlab-careers --limit 5
npm run kit -- --board https://apply.workable.com/huggingface --out /tmp/hf-careers --limit 5 --details 2
```

The generated site searches the public roles and returns the official apply link. It does not submit an application. Details are in [packages/careers-kit/README.md](packages/careers-kit/README.md).

## Tests

```shell
npm test
npm run check
```

`npm test` runs the action tests for all three sites and the kit tests, including a live read of one Greenhouse board and one Workable board. `npm run check` runs `build_network.mjs --check` for each committed network.

Against the live sites:

```shell
node vendor/agentify-website/scripts/check_partner.mjs https://harborline-careers.vercel.app/harborline_careers --origin https://role-desk-six.vercel.app
node vendor/agentify-website/scripts/check_partner.mjs https://fieldnote-careers.vercel.app/fieldnote_careers --origin https://role-desk-six.vercel.app
node vendor/agentify-website/scripts/check_partner.mjs https://role-desk-six.vercel.app/desk
node vendor/agentify-website/scripts/check_partner.mjs https://harborline-careers.vercel.app/harborline_careers
node vendor/agentify-website/scripts/check_partner.mjs https://fieldnote-careers.vercel.app/fieldnote_careers
```

## License

Apache License 2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
