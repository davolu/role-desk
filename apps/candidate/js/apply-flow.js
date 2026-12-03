// Opens one employer window after the visitor agrees, and shows the reference.
// Contact is posted only to that window. It is not a tool argument.
// Copyright 2026 David Oluyale

import { ActionBridgeClient, setActionWindowPrompt } from "../runtime/action-transport.js";
import { Desk } from "./desk.js";
import { armPrefill } from "./live-network.js";
import { PARTNERS } from "./partners.js";

if (typeof window !== "undefined") {
  document.addEventListener("click", (event) => {
    const button = event.target instanceof Element ? event.target.closest("[data-apply]") : null;
    if (!button || !button.dataset.apply) return;
    const partner = PARTNERS.find((item) => item.name === button.dataset.employer);
    if (!partner) return;
    const dialog = document.getElementById("apply-consent");
    const title = document.getElementById("apply-consent-title");
    if (!dialog || !title) return;
    title.textContent = `Send your name, email and CV link to ${partner.name}?`;
    const yes = document.getElementById("apply-yes");
    const cancel = document.getElementById("apply-cancel");
    yes.onclick = () => {
      dialog.close();
      applyNow(button.dataset.apply, partner);
    };
    cancel.onclick = () => dialog.close();
    dialog.showModal();
  });
}

/**
 * Open the employer apply window and wait for its public receipt.
 *
 * :param roleId: The role id.
 * :param partner: The employer.
 */
function applyNow(roleId, partner) {
  const page = Desk.page;
  const name = page.contact.name.trim();
  const email = page.contact.email.trim();
  if (!name || !email) {
    page.editing = true;
    page.status = "Add your name and email, then apply.";
    page.render();
    return;
  }
  const origin = new URL(partner.href).origin;
  armPrefill(origin, {
    name,
    email,
    phone: page.contact.phone,
    portfolioUrl: page.brief.portfolioUrl,
    auto: true,
  });
  const url = new URL("bridge/action-bridge.html", partner.href).href;
  setActionWindowPrompt(({url: bridgeUrl}) => window.open(bridgeUrl, "_blank", "popup,width=720,height=780"));
  const client = new ActionBridgeClient(url, partner.name);
  page.status = `Applying at ${partner.name}…`;
  page.render();
  client.connect(true).then(() => client.request("execute", {
    name: "submit_application",
    args: {roleId},
    requestId: crypto.randomUUID(),
  })).then((receipt) => {
    if (receipt?.reference) {
      page.applied[roleId] = receipt.reference;
      page.status = "";
    } else {
      page.status = receipt?.reason || "The application was not submitted.";
    }
    page.render();
  }).catch((error) => {
    page.status = error?.message || "The employer window did not finish.";
    page.render();
  }).finally(() => {
    setActionWindowPrompt(null);
  });
}
