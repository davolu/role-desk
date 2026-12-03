# Harborline Studio

Fictional careers site. Live: https://harborline-careers.vercel.app/ .

Network URL: `https://harborline-careers.vercel.app/harborline_careers`.

Locally, from the repo root: `npm run serve:harborline`, then http://localhost:8081/ .

The assistant can search the public roles, explain requirements, and submit a demo application after you confirm. Messages and the page data it reads go to your model provider. Demo applications stay in this browser.

Other agent sites may call the network. They can search public roles. The demo apply is shared only with the Role Desk origin in `js/brand.js`, and it opens a window on this site.
