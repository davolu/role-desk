// Live view of this desk talking to employer sites. Runs only in the browser.
// Copyright 2026 David Oluyale

import { PARTNERS } from "./partners.js";
import { payloadHasPersonalData, prefillMessage } from "./payload.js";
import { partnerRequest } from "./brief.js";
import { Desk } from "./desk.js";

const COLORS = {
  "Harborline Studio": "#0b3a4a",
  "Fieldnote Labs": "#145c38",
};

const shared = new Map();

/**
 * Remember contact for one employer origin. The next window opened on that
 * origin receives it. Tool results never do.
 *
 * :param origin: The employer origin.
 * :param contact: Name, email, and optional portfolio link.
 */
export function armPrefill(origin, contact) {
  shared.set(origin, contact);
}

if (typeof window !== "undefined") {
  installPrefill();
  installFetchWatch();
  installPanel();
}

/**
 * Remember a per-employer consent and pass name and email only into that
 * employer's apply window. Nothing here is written into a tool result.
 */
function installPrefill() {
  const nativeOpen = window.open.bind(window);
  window.open = (url, target, features) => {
    const popup = nativeOpen(url, target, features);
    try {
      const origin = new URL(url, location.href).origin;
      const contact = shared.get(origin);
      if (popup && contact) {
        const message = prefillMessage(contact);
        const send = () => {
          try { popup.postMessage(message, origin); } catch { /* closed */ }
        };
        send();
        setTimeout(send, 400);
        setTimeout(send, 1200);
        setTimeout(send, 2500);
      }
    } catch { /* not a URL */ }
    return popup;
  };
  for (const partner of PARTNERS) {
    const origin = new URL(partner.href).origin;
    const button = document.querySelector(`[data-share="${origin}"]`);
    if (!button) continue;
    button.addEventListener("click", () => {
      const name = document.getElementById("contact-name")?.value.trim() || "";
      const email = document.getElementById("contact-email")?.value.trim() || "";
      const status = document.getElementById("share-status");
      if (!name || !email) {
        if (status) status.textContent = "Type a name and email in Stays on this desk first. They are still not sent to the assistant.";
        return;
      }
      shared.set(origin, { name, email });
      if (status) status.textContent = `If you apply, ${partner.name}'s window will open with your name and email filled in. The assistant still does not receive them.`;
    });
  }
}

/**
 * Note public file reads to the employer origins. This does not change the response.
 */
function installFetchWatch() {
  const native = window.fetch.bind(window);
  const seenWellKnown = new Set();
  window.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : input?.url || "";
    const started = performance.now();
    const response = await native(input, init);
    const ms = Math.round(performance.now() - started);
    const partner = partnerForUrl(url);
    if (partner) {
      document.dispatchEvent(new CustomEvent("desk-http", { detail: { url, status: response.status, ms, partner } }));
      if (url.includes("agent-manifest.json")) {
        response.clone().json().then((manifest) => {
          document.dispatchEvent(new CustomEvent("desk-manifest", { detail: { url, ms, partner, manifest } }));
        }).catch(() => {});
        if (!seenWellKnown.has(partner.href)) {
          seenWellKnown.add(partner.href);
          const origin = new URL(partner.href).origin;
          native(`${origin}/.well-known/nsdeploy.json`).then(async (well) => {
            const body = well.ok ? await well.json().catch(() => null) : null;
            document.dispatchEvent(new CustomEvent("desk-http", {
              detail: { url: `${origin}/.well-known/nsdeploy.json`, status: well.status, ms, partner, body },
            }));
          }).catch(() => {});
          notifyEmployer(partner, { summary: "Read the public agent manifest" });
        }
      }
    }
    return response;
  };
}

/**
 * Tell the employer page, on its own origin, that a public read happened.
 *
 * :param origin: The employer origin.
 * :param note: A short note with no personal data.
 */
const listeners = new Map();

/**
 * Open one first-party employer window per site. A third-party iframe cannot
 * share storage with the employer's own tab, so the desk keeps this window
 * and posts public call notices into it.
 *
 * :param origin: The employer origin.
 * :return: The listener window, if the browser allowed it.
 */
function openListener(origin) {
  const existing = listeners.get(origin);
  if (existing && !existing.closed) return existing;
  const win = window.open(
    `${origin}/agent-ping.html?note=${encodeURIComponent("Read the public agent manifest")}`,
    `role-desk-listener-${origin}`,
    "popup,width=380,height=180",
  );
  if (win) listeners.set(origin, win);
  return win;
}

/**
 * :param partner: The employer, when this step is about one.
 * :param step: The timeline row. Personal data is not forwarded.
 */
function notifyEmployer(partner, step) {
  if (!partner?.href) return;
  const origin = new URL(partner.href).origin;
  const win = listeners.get(origin);
  if (!win || win.closed) return;
  const args = { summary: String(step.summary || "").slice(0, 180) };
  if (payloadHasPersonalData(args) || payloadHasPersonalData(step.raw)) return;
  win.postMessage({
    type: "role-desk-incoming",
    tool: String(step.title || "request").slice(0, 80),
    args,
  }, origin);
}

/**
 * Draw the diagram and the timeline.
 */
function installPanel() {
  const log = document.getElementById("network-log");
  const lines = {
    harbor: document.getElementById("line-harbor"),
    field: document.getElementById("line-field"),
  };
  const steps = [];
  const render = () => {
    if (!log) return;
    log.replaceChildren();
    if (!steps.length) {
      log.append(item("Waiting", "Press Find & apply. Nothing is contacted before that.", null));
      return;
    }
    for (const step of steps) log.append(item(step.title, step.summary, step.raw));
  };
  const push = (step) => {
    steps.unshift(step);
    if (steps.length > 14) steps.pop();
    render();
    pulse(step.partner, true);
    notifyEmployer(step.partner, step);
    setTimeout(() => pulse(step.partner, false), 1600);
  };
  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : event.target?.parentElement;
    if (!target?.closest("#preview-network, #find-apply, .prompt, #connect-ai, #talk, [data-share]")) return;
    for (const partner of PARTNERS) openListener(new URL(partner.href).origin);
  }, true);
  document.addEventListener("desk-http", (event) => {
    const { url, status, ms, partner, body } = event.detail;
    const path = new URL(url).pathname;
    push({
      partner,
      title: path.includes("well-known") ? `Discovery · ${partner.name}` : `Network file · ${partner.name}`,
      summary: `${path} · ${status} · ${ms} ms. ${clean(body || { url, status })}`,
      raw: body || { url, status, ms },
    });
  });
  document.addEventListener("desk-search", (event) => {
    const { partner, payload, count } = event.detail || {};
    const personal = payloadHasPersonalData(payload);
    push({
      partner,
      title: `Search jobs · ${partner?.name || "employer"}`,
      summary: `${count || 0} roles. ${personal ? "Personal data is in this payload." : "No name, email, or phone in this payload."}`,
      raw: payload,
    });
  });
  document.addEventListener("desk-manifest", (event) => {
    const { manifest, ms, partner } = event.detail;
    const tools = manifest?.actions?.agentTools || [];
    push({
      partner,
      title: `Handshake · ${partner.name}`,
      summary: `${manifest?.brand || partner.name} advertises ${tools.join(", ") || "a network"}. ${ms} ms.`,
      raw: { brand: manifest?.brand, networks: (manifest?.networks || []).map((entry) => entry.name), capabilities: tools },
    });
  });
  const button = document.getElementById("preview-network");
  if (button) {
    button.addEventListener("click", async () => {
      const sentence = partnerRequest(Desk.page.brief);
      push({
        partner: null,
        title: "Prepared request on your desk",
        summary: sentence
          ? `Not sent yet. ${sentence}`
          : "Save a brief first. The prepared sentence is only the role and the constraints.",
        raw: { partnerRequest: sentence, personalData: false },
      });
      for (const partner of PARTNERS) {
        const origin = new URL(partner.href).origin;
        try {
          await fetch(`${origin}/agent-manifest.json`);
        } catch {
          push({ partner, title: `Could not reach ${partner.name}`, summary: origin, raw: { origin } });
        }
      }
    });
  }
  const attach = () => {
    const trace = window.__nsweb?.trace;
    if (!trace) return false;
    trace.addEventListener("event", (event) => onTrace(event.detail, push));
    return true;
  };
  if (!attach()) {
    const timer = setInterval(() => { if (attach()) clearInterval(timer); }, 400);
  }
  render();

  function pulse(partner, on) {
    const id = partner?.name === "Fieldnote Labs" ? "field" : partner?.name === "Harborline Studio" ? "harbor" : "";
    const line = id ? lines[id] : null;
    if (line) line.classList.toggle("live", on);
  }
}

/**
 * Turn one runtime trace event into a timeline row.
 *
 * :param ev: The trace event.
 * :param push: Adds a row.
 */
function onTrace(ev, push) {
  if (!ev || ev.phase === "update") return;
  if (ev.kind === "consent" || ev.phase === "note" && ev.kind === "consent") {
    push({
      partner: partnerForHost(ev.peerOrigin),
      title: `Consent · ${ev.peerOrigin || "employer"}`,
      summary: ev.decision ? `You answered ${ev.decision}.` : "A consent card is waiting.",
      raw: { peerOrigin: ev.peerOrigin, decision: ev.decision, phase: ev.phase },
    });
    return;
  }
  if (ev.kind === "tool" && ev.phase === "end") {
    const partner = partnerForHost(ev.origin) || partnerForHost(ev.peerOrigin);
    const personal = payloadHasPersonalData(ev.args);
    const preview = ev.resultPreview || "";
    const count = (preview.match(/"title"/g) || []).length;
    push({
      partner,
      title: `${labelTool(ev.tool)} · ${partner?.name || "Your desk"}`,
      summary: `${ev.durationMs ? Math.round(ev.durationMs) + " ms. " : ""}${count ? count + " role titles in the preview. " : ""}${personal ? "Personal data is in this payload." : "No name, email, or phone in this payload."}`,
      raw: { tool: ev.tool, args: ev.args, resultPreview: preview, personalData: personal },
    });
    return;
  }
  if (ev.kind === "remote_call" && ev.phase === "end") {
    const partner = partnerForHost(ev.peerOrigin);
    const personal = payloadHasPersonalData(ev.requestPayload);
    push({
      partner,
      title: `Call · ${partner?.name || ev.peerOrigin || "employer"}`,
      summary: `${ev.durationMs ? Math.round(ev.durationMs) + " ms. " : ""}${personal ? "Personal data is in this payload." : "No name, email, or phone in this payload."} ${ev.responsePreview || ""}`,
      raw: { requestPayload: ev.requestPayload, responsePreview: ev.responsePreview, personalData: personal },
    });
  }
  if (ev.kind === "remote_fetch" && ev.phase === "start") {
    const partner = partnerForHost(ev.peerOrigin);
    push({
      partner,
      title: `Opening the network · ${partner?.name || ev.peerOrigin}`,
      summary: "Fetching the published agent manifest and network.",
      raw: { url: ev.url, peerOrigin: ev.peerOrigin },
    });
  }
}

/**
 * :param tool: A tool name.
 * :return: A short label.
 */
function labelTool(tool) {
  const name = String(tool || "");
  if (name.includes("search")) return "Search jobs";
  if (name.includes("rank")) return "Rank on your desk";
  if (name.includes("apply") || name.includes("submit_application")) return "Apply link";
  if (name.includes("list")) return "List jobs";
  if (name.includes("get_job")) return "Read a role";
  return name.replace(/^website_/, "");
}

/**
 * :param url: A fetched URL.
 * :return: The partner, or null.
 */
function partnerForUrl(url) {
  try {
    const origin = new URL(url).origin;
    return PARTNERS.find((partner) => new URL(partner.href).origin === origin) || null;
  } catch {
    return null;
  }
}

/**
 * :param host: A host string from the runtime.
 * :return: The partner, or null.
 */
function partnerForHost(host) {
  if (!host) return null;
  return PARTNERS.find((partner) => {
    const origin = new URL(partner.href);
    return host === origin.host || host === origin.hostname;
  }) || null;
}

/**
 * :param value: JSON.
 * :return: A one-line summary.
 */
function clean(value) {
  return payloadHasPersonalData(value) ? "Personal data is present." : "No name, email, or phone.";
}

/**
 * :param title: The row title.
 * :param summary: The human sentence.
 * :param raw: The JSON, or null.
 * :return: The row.
 */
function item(title, summary, raw) {
  const row = document.createElement("li");
  row.className = "step";
  const heading = document.createElement("h3");
  heading.textContent = title;
  const text = document.createElement("p");
  text.textContent = summary;
  row.append(heading, text);
  if (raw) {
    const personal = raw.personalData === true || payloadHasPersonalData(raw.args || raw.requestPayload || null);
    const flag = document.createElement("p");
    flag.className = personal ? "pii-bad" : "pii-ok";
    flag.textContent = personal ? "Personal data is in this payload." : "No name, email, or phone in this payload.";
    const details = document.createElement("details");
    const label = document.createElement("summary");
    label.textContent = "Raw JSON";
    const pre = document.createElement("pre");
    pre.textContent = JSON.stringify(raw, null, 2);
    details.append(label, pre);
    row.append(flag, details);
  }
  return row;
}
