# Devpost submission text

Paste the sections below into the submission form. Replace the video link after the YouTube upload. Screenshots: the desk with a shortlist, a consent card, and an employer apply window.

## Project name

Role Desk

## Tagline

A candidate-owned hiring desk that asks employer sites for public roles, and keeps your contact details until you apply in their window.

## Description

Role Desk is a working careers product on the open agentic web, not a chat bolted onto a blank page.

The candidate site is a desk. You save a private brief: skills, place, remote or not, level, and whether a portfolio stands in for a degree. Name, email and phone sit in a separate part of the page. No tool the assistant can call returns them, and the only sentence sent to an employer is built from the role and the constraints. For the demo that sentence is: find public roles, mid-level frontend, remote or Lagos, portfolio instead of a degree.

Three agents run in the browser from a published Neuro SAN network. The front desk talks to you and, after a consent card, calls two other agent sites. The matcher ranks only the roles those sites return. The packet agent drafts a note on your desk. Filing that note is irreversible and asks you first. It still does not contact the employer. When you ask to apply, the employer opens its own window. You type your details there. The chat receives a reference and the role title, not the form.

The two employers are fictional and visually distinct. Harborline Studio is a product studio. Fieldnote Labs is a research-software lab. Each is a conforming agent site: a careers assistant searches the public board, answers what a role requires, and accepts a confirmed demo application. Search is shared with any caller because it is the public page. The apply action is shared only with the desk, and it is irreversible. There is no real applicant tracking system and no real company behind the brands.

A third piece is meant to travel. The careers kit reads a public Greenhouse job board (`boards-api.greenhouse.io`) or a public Workable board (`apply.workable.com` widget and job API) and writes a conforming static career site: manifest, network, browser runtime, `website_search_jobs` and `website_apply_link`, a bridge, and Vercel CORS headers. The generated assistant returns the official apply link. It does not submit an application to a real employer. That is the piece other people can run on a board they already have.

Inference is bring-your-own-key. The settings panel supports Otari and OpenRouter, including their connect buttons, and any other OpenAI-compatible router the runtime lists. The key stays in the browser and is not sent to a partner site.

## Links to put on the form

- Role Desk (public site): https://role-desk-six.vercel.app
- Harborline Studio: https://harborline-careers.vercel.app
- Fieldnote Labs: https://fieldnote-careers.vercel.app
- Source: https://github.com/davolu/role-desk
- Network URL for the desk: https://role-desk-six.vercel.app/desk
- Harborline network: https://harborline-careers.vercel.app/harborline_careers
- Fieldnote network: https://fieldnote-careers.vercel.app/fieldnote_careers
- Video (under two minutes, your voice, the project in a browser): YOUR-YOUTUBE-URL

## Built with

HTML, CSS, JavaScript, TypeScript, the open agentic web profile (Neuro SAN HOCON, nsDeploy browser runtime via the agentify-website skill), Otari, OpenRouter, Greenhouse Job Board API, Workable public jobs API, Vercel.

## Try it

Open https://role-desk-six.vercel.app . Load the sample brief. Add your own model key in AI model settings. Ask: "Find me a mid-level frontend role, remote or Lagos, that accepts a portfolio instead of a degree." Allow each employer card. Ask to file a packet, then to apply. Complete the employer window. The kit's README explains how to generate a site from a public board.
