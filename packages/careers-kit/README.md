# Careers kit

A small open-source tool that turns a public Greenhouse or Workable job board into a static site that conforms to the [open agentic web MVP](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md).

Hiring boards already publish jobs. They do not publish an agent network another site can call. This kit reads the public API and writes the files a caller needs: `agent-manifest.json`, a Neuro SAN network, `links.json`, the browser `runtime/`, `website_list_jobs`, `website_search_jobs`, `website_get_job` and `website_apply_link`, a bridge so other agent sites can call it, and a `vercel.json` that sends `Access-Control-Allow-Origin: *` on the public agent files.

The generated assistant searches those public roles and returns the official apply link. It does not submit an application and it does not ask for a name, email or phone. Submitting on a real board stays on that board's own page.

## Boards

Greenhouse job board API (no key):

```text
GET https://boards-api.greenhouse.io/v1/boards/{token}/jobs?content=true
```

Accepted URLs include `https://boards-api.greenhouse.io/v1/boards/gitlab/jobs`, `https://boards.greenhouse.io/gitlab` and `https://job-boards.greenhouse.io/gitlab`.

Workable public widget and job detail (no key):

```text
GET https://apply.workable.com/api/v1/widget/accounts/{account}
GET https://apply.workable.com/api/v1/accounts/{account}/jobs/{shortcode}
```

An account page such as `https://apply.workable.com/huggingface` is enough.

## Use

From the Role Desk repo, with Node 22:

```shell
node --experimental-strip-types packages/careers-kit/src/cli.ts \
  --board https://boards-api.greenhouse.io/v1/boards/gitlab/jobs \
  --out /tmp/gitlab-careers \
  --limit 10

node --experimental-strip-types packages/careers-kit/src/cli.ts \
  --board https://apply.workable.com/huggingface \
  --out /tmp/hf-careers \
  --limit 10 \
  --details 5
```

`--limit` keeps the first N roles. `--details` is how many Workable descriptions to fetch (default 25). Greenhouse returns the posting HTML in the list when `content=true` is set, and the kit stores a plain-text excerpt of at most 1200 characters plus the public URL.

`--force` replaces an existing output folder.

Then:

```shell
node vendor/agentify-website/scripts/serve_site.mjs /tmp/gitlab-careers --port 8090
node vendor/agentify-website/scripts/build_network.mjs /tmp/gitlab-careers/gitlab_careers.hocon --manifest /tmp/gitlab-careers/agent-manifest.json --check
```

The network URL is the site origin plus the network name printed by the command, for example `https://your-host/gitlab_careers`.

Deploy the output folder as its own Vercel project. The generated `vercel.json` is the CORS config. Use your own key in **⚙ AI model settings**. The default router is hosted Otari.

## What other sites receive

The bridge shares `list_jobs`, `search_jobs`, `get_job` and `apply_link` with every origin, because each of those returns only what the public board already shows. There is no shared write. A caller cannot submit an application through this site.

Do not commit a generated folder from a real company's board into a public demo if you need to avoid that company's name and posting text. Generate it when you need it. The kit tests use a fictional fixture plus a live fetch that is not committed.

## Tests

```shell
node --experimental-strip-types --test packages/careers-kit/test/kit.test.ts
```

The live tests need network access to Greenhouse and Workable.
