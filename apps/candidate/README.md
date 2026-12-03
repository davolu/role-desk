# Role Desk

Candidate site. From the repo root:

```shell
npm run serve:desk
```

Live: https://role-desk-six.vercel.app/ . Network URL: `https://role-desk-six.vercel.app/desk`.

Locally, from the repo root: `npm run serve:desk`, then http://127.0.0.1:8080/ . The published network still calls the live employers.

The assistant sends your messages, and the brief it reads, to the model provider you pick in **⚙ AI model settings**. It does not send your name, email or phone to Harborline Studio or Fieldnote Labs. Delete the saved setup and close the tab when you finish. Full notes are in the repository README.

## Linked sites

- Harborline Studio: `https://harborline-careers.vercel.app/harborline_careers`
- Fieldnote Labs: `https://fieldnote-careers.vercel.app/fieldnote_careers`

A consent card names the employer, its host, and the first 140 characters of the request before anything is fetched. **Always allow** skips the card for every partner on that host until reload. The request is supposed to be the role and constraints only. The runtime does not filter it, so read the card. The partner network runs in this browser on your key. Harborline and Fieldnote share job search, and they share a demo apply that opens on their own window. You type your details there. The chat gets a reference and the role. A call costs more than the card's token estimate. The live origins are already wired. See `docs/DEPLOY.md`.
