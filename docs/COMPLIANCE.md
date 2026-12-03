# Rules compliance

Official rules: https://cognizant-agenticweb.devpost.com/rules
Resources: https://cognizant-agenticweb.devpost.com/resources
Spec: MVP Profile 0.3, https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md
Skill followed for the sites: `skills/agentify-website/SKILL.md` in that repo (vendored here under `vendor/agentify-website`, Node 22).

Submission deadline on the rules page: Monday, January 11, 2027, 8:00 am Pacific, which is 16:00 UTC.

This file maps each requirement to evidence in the repo, and lists what only David can finish on Devpost.

## How to enter

| Rule | Evidence |
| --- | --- |
| Register on the hackathon site and submit during the Submission Period (11 Nov 2026 20:00 Pacific through 11 Jan 2027 08:00 Pacific). | David registers and submits. This repository was created for the project during that window. |
| Build with the published open agentic web specification. | Three sites follow MVP Profile 0.3 and the agentify-website skill. `npm run check` runs `build_network.mjs --check`. |
| Optional Otari account and credits. | Not required to run. The settings panel can connect to Otari. Credits are a Devpost registration matter. |

## Project requirements

| Rule | Evidence |
| --- | --- |
| A working open agentic website, standard open web technologies, conforming to the spec as of the start of the Submission Period. | Static HTML, CSS and JavaScript modules. TypeScript is used for the careers kit and run with Node's type stripping. No private API. |
| Publicly accessible, runs in a current browser, matches the video and the text. | Deploy steps are in `docs/DEPLOY.md`. Until the three Vercel URLs exist, this item is open. The local servers are `npm run serve:desk`, `serve:harborline` and `serve:fieldnote`. |
| New project, or a significant update during the period. | New repository. No prior Role Desk release. |
| Third-party APIs used under their terms. | Greenhouse's public job-board API and Workable's public widget and job API are read by the kit. No key is required or stored. Generated sites are not committed when they contain a real company's postings. The two demo employers use original fictional copy. The browser runtime is Apache-2.0; see `NOTICE`. |

## Submission requirements (the pass/fail stage)

The rules require the public URL to contain all of the following.

| Required on the public site | Where |
| --- | --- |
| A publicly accessible conforming `.json` file that describes an agent network and its capabilities. | `agent-manifest.json` plus `<network>.network.json` on each app. CORS `Access-Control-Allow-Origin: *` in each `vercel.json`. |
| A `runtime` that can run the network in the browser. | `runtime/` copied unchanged from the skill into each app. |
| An interface for users or agents to interact with the network. | The assistant section on each `index.html`, mounted by `site.js`. Other agents use the network URL and `bridge/action-bridge.html`. |
| An optional interface to configure LLMs and keys. | The runtime's **⚙ AI model settings** panel: Otari, OpenRouter, and the other routers it lists. `llm_router.base_url` is `https://api.otari.ai/api/v1`. |
| The network can interact with the website, with other agentic websites, or be called by them. | Each site's `website_*` actions call the page. The desk calls Harborline and Fieldnote after consent. Each site's bridge can be called by another site. |

| Also required on the form | Status |
| --- | --- |
| Text description of features. | `docs/DEVPOST.md` is the paste-ready text. |
| Demonstration video under 2 minutes, project running in a browser, entrant's own voice, public on YouTube, no third-party trademarks or copyrighted music. | Not recorded here. Script: `docs/DEMO_SCRIPT.md`. David records and uploads it. |
| One or more screenshots. | David captures them from the running sites (desk, consent card, employer window). |
| Optional tools shared with the community, for Potential Impact. | `packages/careers-kit` and its README. |

## Spec checklist (MVP Profile 0.3)

| Spec item | Evidence |
| --- | --- |
| `agent-manifest.json` with `name`, `front_man`, `hocon`, `llm_router`, `allowed_peers`, `peer_policy`, actions. | Each app's manifest. Protocol name `nsdeploy`, from `runtime/README.md`. |
| Resolved `<network>.network.json` built from `.hocon` by `build_network.mjs`, not edited by hand. | `npm run build` / `npm run check`. |
| `links.json`. | Present, version 1, one entry per network. |
| Browser `runtime/` unchanged. | Copied from the skill. |
| `site-actions.js`. | Page operations. Effects are `read`, `write`, or `irreversible`. |
| `bridge/bridge-actions.js` and `bridge/action-bridge.html`. | Bridge module is source. `action-bridge.html` and `bridge/agent-manifest.json` are build outputs. |
| Optional `.well-known` discovery files. | `.well-known/nsdeploy.json` and `.well-known/nsdeploy-agent.json`, plus `agent-mcp.json`. |
| HTTPS in production, HTTP only on loopback. | Live origins are wired: `https://role-desk-six.vercel.app`, `https://harborline-careers.vercel.app`, and `https://fieldnote-careers.vercel.app`. See `docs/DEPLOY.md`. |
| CORS on public agent artifacts. | `vercel.json`. The skill's `serve_site.mjs` sends the same header locally. |
| BYOK settings. | Runtime panel. Key is not in git. |
| Irreversible actions confirm. | `file_packet` on the desk and `apply_for_role` on each employer use the page dialog. The shared employer apply uses `confirmsInWindow` and opens the employer window (`bridge/write-window.js`). |
| Private context stays private across sites. | No `sly_data` field is forwarded. Contact is not in any tool result on the desk. Partner requests are `partnerRequest` and `applyRequest` in `apps/candidate/js/brief.js`. Tests scan results for a planted name, email and phone. |
| Peer policy closed. | `peer_policy.mode` is `closed`. The desk's `allowed_peers` lists the two employer origins only. |
| Do not invent fields. | Manifest and network fields are the ones in the skill templates and the runtime README. |

`build_network.mjs --check` and `check_partner.mjs` both ways (caller origin, and no origin so any caller can load the site) are the commands in the root README. Run them against the local servers before relying on a deploy.

## Judging criteria, for the write-up

| Criterion | How the project addresses it |
| --- | --- |
| Technological implementation | Three linked networks, shared reads, a shared irreversible write with an exact caller list, consent before contact, BYOK, and the kit emitting the same shape. |
| Design | The desk is a product: brief, shortlist, packet, filed records, and a path that still works when the assistant does not load. The two employers do not share a skin. |
| Potential impact | Candidates should not paste a CV into every chat. The kit lets someone stand up a callable career site from a board they already publish. |
| Quality of the idea | The caller and the employer split the application. Search is a conversation between sites. Contact is typed where the application is kept. |

## Intellectual property and eligibility

| Rule | Evidence |
| --- | --- |
| Original work, owned by the entrant. | Original product copy and code. Runtime and skill are used under Apache-2.0 (`LICENSE`, `NOTICE`). |
| Open source license. | Apache-2.0. |
| No third-party trademarks or copyrighted material in the submission. | Harborline Studio and Fieldnote Labs are fictional names chosen for this project. The video script says not to show third-party logos or music. The kit can fetch real boards at runtime; those outputs are not part of the committed demo. |
| No secrets in the repo. | No `.env`. `.gitignore` ignores `.env` and `.env.*`. Model keys are entered in the browser. |
| Eligibility, age, excluded regions, employee prize. | David's to confirm on the form. The rules exclude residents of Brazil, Quebec, Russia, Crimea, Cuba, Iran, North Korea and other comprehensively sanctioned territories. Employees of the sponsor and partners are eligible for the employee prize only. |
| Project not developed with financial or preferential support from the sponsor. | No such support is represented in this repo. |
| English. | All docs and UI copy are in English. |

## What David still does

1. The three sites are deployed. After this wiring commit reaches `main`, Vercel redeploys them. Put the URLs from `docs/DEVPOST.md` on the form.
2. Record the video from `docs/DEMO_SCRIPT.md` in his own voice, upload it as a public YouTube video under two minutes, and paste the link.
3. Take screenshots of the running sites.
4. Paste `docs/DEVPOST.md`, then register and submit on Devpost before 11 January 2027, 16:00 UTC.
5. After a local session, delete the saved model setup and close the tab.
