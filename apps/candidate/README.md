# Role Desk

Candidate site. From the repo root:

```shell
npm run serve:desk
```

Open http://127.0.0.1:8080/ . Network URL: `http://127.0.0.1:8080/desk`.

The assistant sends your messages, and the brief it reads, to the model provider you pick in **⚙ AI model settings**. It does not send your name, email or phone to Harborline Studio or Fieldnote Labs. Delete the saved setup and close the tab when you finish. Full notes are in the repository README.

## Linked sites

- Harborline Studio: `http://localhost:8081/harborline_careers` (serve with `npm run serve:harborline`).
- Fieldnote Labs: `http://[::1]:8082/fieldnote_careers` (serve with `npm run serve:fieldnote`).

A consent card names the employer, its host, and the first 140 characters of the request before anything is fetched. **Always allow** skips the card for every partner on that host until reload. The request is supposed to be the role and constraints only. The runtime does not filter it, so read the card. The partner network runs in this browser on your key. Harborline and Fieldnote share job search, and they share a demo apply that opens on their own window. You type your details there. The chat gets a reference and the role. A call costs more than the card's token estimate.

Replace the loopback URLs before hosting. See `docs/DEPLOY.md`.
