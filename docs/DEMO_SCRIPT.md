# Demo script

Say this in your own voice, on camera, with the desk open in a browser. Aim for about 90 seconds. No background music. No third-party logos.

## Before you record

1. Serve or open the three deployed sites. Locally: `npm run serve:desk`, `npm run serve:harborline`, `npm run serve:fieldnote`, then open http://127.0.0.1:8080/ .
2. Click **Load sample brief**. Leave name, email and phone empty.
3. In **⚙ AI model settings**, connect Otari or OpenRouter, or paste a key with a low spending limit. Save and start. You can show the panel for a second. Do not read the key aloud.
4. Have Harborline (http://localhost:8081/ locally) ready in a second tab in case you want to show the board, but the story happens on the desk.

## What to say

"This is Role Desk. It's my hiring desk, in the browser. The brief on the left is mine: mid-level frontend, remote or Lagos, a portfolio instead of a degree. My name and email are not part of that brief, and the assistant cannot read them.

I'll ask it: find me a mid-level frontend role, remote or Lagos, that accepts a portfolio instead of a degree.

It has to ask me before it calls anyone. This card is Harborline Studio. The request is only the role and the constraints. I'll allow it. Fieldnote Labs gets the same question, and its own card.

The matcher ranks what those boards actually returned. The top match is Harborline's mid-level frontend role: remote, including Lagos, portfolio accepted. A role that needs a degree sinks, even if it is in Lagos.

I'll ask it to draft a packet and file it on my desk. Filing stays here. It does not send my contact details.

Now I'll ask it to apply to that Harborline role. The employer opens its own window. I type my name and email there, not in the chat. The chat only gets a reference and the role.

The same pattern is a kit in the repo. Point it at a public Greenhouse or Workable board and it writes a conforming career site: a manifest, a network, search, and the official apply link, with CORS so another desk can call it."

## If a card is declined

Say that nothing was fetched, and that the desk should say so. Do not retry on camera unless you mean to allow it.

## After

Delete the saved setup and close the tab before you share the screen recording anywhere else.
