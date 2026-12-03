// Role Desk page. The assistant and the buttons call these methods.
// Copyright 2026 David Oluyale
//
// Contact (name, email, phone) is kept on the page and in a separate store.
// No method that the agent tools call returns those fields.

import { applyRequest, briefIsSaved, normalizeBrief, partnerRequest } from "./brief.js";
import { packetNote } from "./packet.js";
import { PARTNERS, sampleBrief } from "./partners.js";
import { publicRole, rankRoles } from "./rank.js";

const CANNOT = [
  "schedule an interview",
  "negotiate pay",
  "check a visa or a work permit",
  "read another person's application",
  "send a name, an email or a phone number to another site",
];

/**
 * The candidate's desk: brief, shortlist, packet and filed packets.
 */
export class DeskPage {
  /**
   * Start from an empty saved brief. Contact starts empty and is never part of
   * the object the tools return.
   */
  constructor() {
    this.brief = normalizeBrief({});
    this.contact = {name: "", email: "", phone: ""};
    this.shortlist = [];
    this.packet = null;
    this.filed = [];
    this.version = 0;
    this.status = "";
    this.applied = {};
    this.editing = false;
    this.load();
  }

  /**
   * Restore a saved brief and contact from this browser, when storage exists.
   */
  load() {
    const store = memory();
    try {
      const saved = JSON.parse(store.getItem("role-desk-brief") || "null");
      if (saved && typeof saved === "object") {
        this.brief = normalizeBrief(saved);
      }
      const contact = JSON.parse(store.getItem("role-desk-contact") || "null");
      if (contact && typeof contact === "object") {
        this.contact = {
          name: String(contact.name || "").slice(0, 80),
          email: String(contact.email || "").slice(0, 120),
          phone: String(contact.phone || "").slice(0, 40),
        };
      }
    } catch {
      // A bad stored value is ignored. The page starts empty.
    }
  }

  /**
   * Persist the brief and, separately, the contact.
   */
  persist() {
    const store = memory();
    store.setItem("role-desk-brief", JSON.stringify(this.brief));
    store.setItem("role-desk-contact", JSON.stringify(this.contact));
  }

  /**
   * The public state the assistant is allowed to read.
   *
   * :return: The brief, partner links, shortlist, packet and filed packets.
   */
  readBrief() {
    return {
      ok: true,
      saved: briefIsSaved(this.brief),
      brief: {...this.brief, skills: [...this.brief.skills]},
      partnerRequest: partnerRequest(this.brief),
      partners: PARTNERS.map((partner) => ({name: partner.name, href: partner.href})),
      cannot: [...CANNOT],
      shortlist: this.shortlist.map((role) => ({...role, skills: [...role.skills], reasons: [...(role.reasons || [])]})),
      packet: this.packet ? {...this.packet} : null,
      filed: this.filed.map((item) => ({...item})),
      version: this.version,
    };
  }

  /**
   * What any other agent site may read: the public description and board links.
   *
   * :return: Facts the public page already shows.
   */
  readPublic() {
    return {
      ok: true,
      name: "Role Desk",
      summary: "A candidate-owned desk that ranks public roles against a private brief and files an application packet in the browser.",
      partners: PARTNERS.map((partner) => ({name: partner.name, href: partner.href})),
      cannot: [...CANNOT],
    };
  }

  /**
   * Rank roles the assistant already collected. Changes nothing on the page.
   *
   * :param roles: Public roles from employer tool results.
   * :return: The ranked roles, or a refusal when none are usable.
   */
  rankRoles(roles) {
    const ranked = rankRoles(roles, this.brief);
    if (!ranked.length) {
      return {ok: false, reason: "None of those roles had an id and a title.", field: "roles"};
    }
    return {ok: true, roles: ranked, version: this.version};
  }

  /**
   * The apply sentence for a role that is already on the shortlist.
   *
   * :param roleId: The role id.
   * :return: The sentence to send, or a refusal.
   */
  applyRequest(roleId) {
    const role = this.roleOnShortlist(roleId);
    if (!role) {
      return {ok: false, reason: "That role is not on the shortlist.", field: "roleId"};
    }
    return {ok: true, roleId: role.id, request: applyRequest(role.id), href: role.href};
  }

  /**
   * Replace the visible shortlist. The visitor can clear it.
   *
   * :param roles: Public roles, usually the ranked list.
   * :return: The updated public state, or a refusal.
   */
  saveShortlist(roles) {
    const next = [];
    for (const raw of roles || []) {
      const role = publicRole(raw);
      if (!role) {
        return {ok: false, reason: "Each role needs an id and a title.", field: "roles"};
      }
      next.push({...role, score: Number.isFinite(raw.score) ? raw.score : 0, reasons: Array.isArray(raw.reasons) ? raw.reasons.map(String).slice(0, 12) : []});
    }
    if (!next.length) {
      return {ok: false, reason: "There are no roles to put on the desk.", field: "roles"};
    }
    this.shortlist = next;
    this.packet = null;
    this.version += 1;
    this.status = "";
    this.persist();
    this.render();
    return this.readBrief();
  }

  /**
   * Remove the shortlist and any unfiled packet.
   *
   * :return: The updated public state.
   */
  clearShortlist() {
    this.shortlist = [];
    this.packet = null;
    this.version += 1;
    this.status = "";
    this.persist();
    this.render();
    return this.readBrief();
  }

  /**
   * Draft a packet for one shortlisted role. Does not file it and does not
   * contact an employer.
   *
   * :param roleId: The role id.
   * :return: The updated public state, or a refusal.
   */
  draftPacket(roleId) {
    const role = this.roleOnShortlist(roleId);
    if (!role) {
      return {ok: false, reason: "That role is not on the shortlist.", field: "roleId"};
    }
    this.packet = {
      roleId: role.id,
      title: role.title,
      employer: role.employer,
      href: role.href,
      note: packetNote(this.brief, role),
    };
    this.version += 1;
    this.status = "";
    this.persist();
    this.render();
    return this.readBrief();
  }

  /**
   * Check a file-packet call without changing anything.
   *
   * :param args: roleId and expectedVersion.
   * :return: ok with the packet details, or ok false with the site's reason.
   */
  checkFile(args) {
    const roleId = String(args?.roleId || "").trim();
    if (!this.packet) {
      return {ok: false, reason: "There is no packet to file. Draft one first.", field: "roleId"};
    }
    if (this.packet.roleId !== roleId) {
      return {ok: false, reason: "The packet on the desk is for a different role.", field: "roleId"};
    }
    if (!Number.isInteger(args?.expectedVersion) || args.expectedVersion !== this.version) {
      return {ok: false, reason: "The desk changed since that version. Read the desk again.", field: "expectedVersion"};
    }
    return {
      ok: true,
      title: this.packet.title,
      employer: this.packet.employer,
      note: this.packet.note,
    };
  }

  /**
   * File the current packet on this desk. Does not send contact anywhere.
   *
   * :param args: roleId and expectedVersion.
   * :return: The receipt, or a refusal. A refusal changes nothing.
   */
  filePacket(args) {
    const check = this.checkFile(args);
    if (!check.ok) {
      this.status = check.reason;
      this.render();
      return {ok: false, reason: check.reason, field: check.field};
    }
    const reference = `RD-${1001 + this.filed.length}`;
    const record = {
      reference,
      roleId: this.packet.roleId,
      title: this.packet.title,
      employer: this.packet.employer,
      note: this.packet.note,
    };
    this.filed = [...this.filed, record];
    this.version += 1;
    this.status = "";
    this.persist();
    this.render();
    return {
      ok: true,
      reference,
      roleId: record.roleId,
      title: record.title,
      employer: record.employer,
      note: record.note,
      version: this.version,
    };
  }

  /**
   * Save the public brief from a plain object. Contact is not accepted.
   *
   * :param brief: Public brief fields.
   * :return: The updated public state.
   */
  setBrief(brief) {
    this.brief = normalizeBrief(brief);
    this.version += 1;
    this.persist();
    this.writeForm();
    this.render();
    return this.readBrief();
  }

  /**
   * Save the sample brief used by the demo question. Does not set contact.
   *
   * :return: The updated public state.
   */
  loadSample() {
    this.editing = false;
    return this.setBrief(sampleBrief());
  }

  /**
   * Copy the public form fields into the saved brief.
   *
   * :return: The updated public state, or a refusal when the form is blank.
   */
  saveBriefFromForm() {
    const form = readForm();
    const brief = normalizeBrief({
      skills: form.skills,
      location: form.location,
      remote: form.remote,
      level: form.level,
      family: form.family,
      credential: form.credential,
      portfolioUrl: form.portfolioUrl,
    });
    if (!briefIsSaved(brief)) {
      this.status = "Add a job family, a place, or at least one skill, then save.";
      this.render();
      return {ok: false, reason: this.status, field: "family"};
    }
    this.contact = {
      name: form.name.slice(0, 80),
      email: form.email.slice(0, 120),
      phone: form.phone.slice(0, 40),
    };
    this.editing = false;
    return this.setBrief(brief);
  }

  /**
   * Save the profile, then read both public boards and rank them here.
   * No model key is required. Contact is not included in the requests.
   *
   * :return: A promise of the public state, or a refusal.
   */
  async findAndApply() {
    if (this.editing || !briefIsSaved(this.brief)) {
      const saved = this.saveBriefFromForm();
      if (!saved.ok) return saved;
    }
    this.status = "Asking Harborline and Fieldnote…";
    this.render();
    for (const partner of PARTNERS) {
      const origin = new URL(partner.href).origin;
      try { await fetch(`${origin}/agent-manifest.json`); } catch { /* the board read reports this */ }
    }
    const result = await this.matchBoards();
    if (result?.ok) {
      this.status = `${this.shortlist.length} roles. Best match first.`;
      this.render();
      const sentence = partnerRequest(this.brief);
      for (const partner of PARTNERS) {
        const count = this.shortlist.filter((role) => role.employer === partner.name).length;
        document.dispatchEvent(new CustomEvent("desk-search", {
          detail: { partner, payload: { request: sentence }, count },
        }));
      }
    }
    return result;
  }

  /**
   * Fetch public job files from the linked boards and rank them.
   * This is the visitor's button. A board that sends no CORS header is reported
   * as unreachable. Nothing is invented when a fetch fails.
   *
   * :return: A promise of the public state, or a refusal.
   */
  async matchBoards() {
    const found = [];
    const problems = [];
    for (const partner of PARTNERS) {
      try {
        const response = await fetch(partner.jobs);
        if (!response.ok) {
          problems.push(`${partner.name} answered ${response.status}.`);
          continue;
        }
        const body = await response.json();
        const jobs = Array.isArray(body) ? body : body.jobs;
        if (!Array.isArray(jobs)) {
          problems.push(`${partner.name} did not return a job list.`);
          continue;
        }
        for (const job of jobs) {
          found.push({...job, employer: job.employer || partner.name});
        }
      } catch {
        problems.push(`${partner.name} could not be read from this page. Ask the assistant, which calls that board after you agree.`);
      }
    }
    if (!found.length) {
      this.status = problems.join(" ") || "No roles were returned.";
      this.render();
      return {ok: false, reason: this.status};
    }
    const ranked = rankRoles(found, this.brief);
    this.saveShortlist(ranked);
    if (problems.length) {
      this.status = problems.join(" ");
      this.render();
    }
    return this.readBrief();
  }

  /**
   * Find a shortlisted role.
   *
   * :param roleId: The role id.
   * :return: The role, or null.
   */
  roleOnShortlist(roleId) {
    const id = String(roleId || "").trim();
    return this.shortlist.find((role) => role.id === id) || null;
  }

  /**
   * Write the saved brief and contact into the form. Does not move focus.
   */
  writeForm() {
    const skills = document.getElementById("brief-skills");
    const location = document.getElementById("brief-location");
    const remote = document.getElementById("brief-remote");
    const level = document.getElementById("brief-level");
    const family = document.getElementById("brief-family");
    const credential = document.getElementById("brief-credential");
    const portfolio = document.getElementById("brief-portfolio");
    if (skills) skills.value = this.brief.skills.join(", ");
    if (location) location.value = this.brief.location;
    if (remote) remote.checked = this.brief.remote;
    if (level) level.value = this.brief.level;
    if (family) family.value = this.brief.family;
    if (credential) credential.value = this.brief.credential;
    if (portfolio) portfolio.value = this.brief.portfolioUrl;
    const name = document.getElementById("contact-name");
    const email = document.getElementById("contact-email");
    const phone = document.getElementById("contact-phone");
    if (name) name.value = this.contact.name;
    if (email) email.value = this.contact.email;
    if (phone) phone.value = this.contact.phone;
  }

  /**
   * Draw the shortlist, packet and filed list.
   */
  render() {
    const shortlist = document.getElementById("shortlist");
    const packet = document.getElementById("packet-view");
    const filed = document.getElementById("filed-list");
    const status = document.getElementById("desk-status");
    const partners = document.getElementById("partner-list");
    if (shortlist) {
      const summary = this.shortlist.length
        ? this.shortlist.map((role, index) => `${index + 1}. ${role.title} — ${role.employer} — score ${role.score}. ${(role.reasons || []).join(" ")}`).join("\n")
        : "No roles on the desk yet.";
      shortlist.textContent = summary;
      paint(shortlist, this.shortlist.length
        ? this.shortlist.map((role) => roleCard(role, this.applied[role.id]))
        : []);
    }
    if (packet) {
      const summary = this.packet
        ? `${this.packet.title} at ${this.packet.employer}\n${this.packet.note}`
        : "No packet drafted.";
      packet.textContent = summary;
      paint(packet, [this.packet
        ? packetCard(this.packet)
        : note("No packet drafted. Ask the assistant after a role is on the shortlist.")]);
    }
    if (filed) {
      const summary = this.filed.length
        ? this.filed.map((item) => `${item.reference}: ${item.title} at ${item.employer}`).join("\n")
        : "Nothing filed on this desk yet.";
      filed.textContent = summary;
      paint(filed, this.filed.length
        ? this.filed.map((item) => note(`${item.reference}: ${item.title} at ${item.employer}`))
        : [note("Nothing filed on this desk yet.")]);
    }
    if (status) {
      status.textContent = this.status;
    }
    if (partners) {
      partners.textContent = PARTNERS.map((partner) => `${partner.name} ${partner.href}`).join("\n");
      paint(partners, PARTNERS.map((partner) => {
        const link = el("a", partner.name, "partner-chip");
        link.href = partner.href;
        return link;
      }));
    }
    const form = document.getElementById("brief-form");
    const chip = document.getElementById("profile-chip");
    const summary = document.getElementById("profile-summary");
    if (form && chip) {
      const saved = briefIsSaved(this.brief) && !this.editing;
      form.hidden = saved;
      chip.hidden = !saved;
      if (summary) {
        const who = this.contact.name || "Profile saved";
        const want = [this.brief.level, this.brief.family].filter(Boolean).join(" ");
        const place = this.brief.remote
          ? (this.brief.location ? `${this.brief.location}, remote` : "remote")
          : this.brief.location;
        summary.textContent = [who, want, place].filter(Boolean).join(" · ");
      }
    }
  }

  /**
   * Wire the page buttons to the same methods the assistant uses.
   */
  bind() {
    this.writeForm();
    this.render();
    const on = (id, method) => {
      const button = document.getElementById(id);
      if (!button) {
        return;
      }
      button.addEventListener("click", () => {
        method();
      });
    };
    on("save-brief", () => this.saveBriefFromForm());
    on("load-sample", () => {
      this.contact = {name: "Ada Example", email: "ada@example.com", phone: ""};
      this.loadSample();
    });
    on("profile-edit", () => {
      this.editing = true;
      this.render();
    });
    on("find-apply", () => {
      this.findAndApply();
    });
    on("match-boards", () => {
      this.matchBoards();
    });
    on("clear-shortlist", () => this.clearShortlist());
    on("file-packet-button", () => {
      if (!this.packet) {
        this.status = "Draft a packet before filing it.";
        this.render();
        return;
      }
      const result = this.filePacket({roleId: this.packet.roleId, expectedVersion: this.version});
      if (!result.ok) {
        this.status = result.reason;
        this.render();
      }
    });
    const connect = document.getElementById("connect-ai");
    if (connect) {
      connect.addEventListener("click", () => {
        const settings = document.querySelector("#agent-app .ns-settings");
        if (settings) {
          settings.open = true;
          settings.scrollIntoView({block: "nearest"});
          return;
        }
        document.getElementById("assistant-status")?.scrollIntoView({block: "nearest"});
      });
    }
    const copy = document.getElementById("copy-query");
    const query = document.getElementById("demo-query");
    if (copy && query) {
      copy.addEventListener("click", () => fillPrompt(query.textContent.trim()));
    }
    if (typeof document.querySelectorAll === "function") {
      for (const button of document.querySelectorAll("[data-prompt]")) {
        button.addEventListener("click", () => fillPrompt(button.getAttribute("data-prompt") || ""));
      }
    }
  }
}

/**
 * Put a suggested prompt in the chat box, or copy it if the assistant is not up.
 *
 * :param text: The prompt.
 */
function fillPrompt(text) {
  const input = document.getElementById("ns-input");
  if (input) {
    input.value = text;
    input.focus();
    return;
  }
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).catch(() => {});
  }
}

/**
 * Replace the host's children in the browser. The text already stored on the
 * host stays for the test stand-in, which reads that text rather than children.
 *
 * :param host: The element.
 * :param nodes: The cards to show.
 */
function paint(host, nodes) {
  if (typeof host.replaceChildren === "function") {
    host.replaceChildren(...nodes);
  }
}

/**
 * :param tag: The tag name.
 * :param text: The text.
 * :param className: Optional class.
 * :return: The element.
 */
function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

/**
 * :param text: The message.
 * :return: A quiet note.
 */
function note(text) {
  return el("p", text, "empty-note");
}

/**
 * :param role: A shortlisted role.
 * :return: A job card.
 */
function roleCard(role, reference) {
  const card = el("article", "", "job-card");
  const head = el("div", "", "job-card-head");
  head.append(el("span", monogram(role.employer), "logo"), (() => {
    const titles = el("div", "", "");
    titles.append(el("h3", role.title), el("p", role.employer || "Employer", "employer"));
    return titles;
  })());
  const place = [role.location, role.remote ? "Remote" : ""].filter(Boolean).join(" · ");
  card.append(head, el("p", place, "meta"));
  if (role.reasons?.length) card.append(el("p", role.reasons[0], "why"));
  if (reference) {
    card.append(el("p", `Applied ✓ Reference ${reference}`, "applied"));
  } else {
    const apply = el("button", "Apply for me", "apply");
    apply.type = "button";
    apply.dataset.apply = role.id;
    apply.dataset.employer = role.employer || "";
    card.append(apply);
  }
  return card;
}

/**
 * :param packet: The drafted packet.
 * :return: A packet card.
 */
function packetCard(packet) {
  const card = el("article", "", "job-card");
  card.append(el("h3", packet.title), el("p", packet.employer, "employer"), el("p", packet.note, "why"));
  return card;
}

/**
 * :param name: An employer name.
 * :return: One or two initials.
 */
function monogram(name) {
  const parts = String(name || "R").split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] || "R") + (parts[1]?.[0] || "")).toUpperCase();
}

/**
 * Read the form. Missing elements count as empty, so a test can call this
 * after the stub document is in place.
 *
 * :return: The form values.
 */
function readForm() {
  const value = (id) => document.getElementById(id)?.value || "";
  const checked = (id) => Boolean(document.getElementById(id)?.checked);
  return {
    skills: value("brief-skills"),
    location: value("brief-location"),
    remote: checked("brief-remote"),
    level: value("brief-level"),
    family: value("brief-family"),
    credential: value("brief-credential"),
    portfolioUrl: value("brief-portfolio"),
    name: value("contact-name"),
    email: value("contact-email"),
    phone: value("contact-phone"),
  };
}

/**
 * Browser storage, or a stand-in when the page is imported under Node.
 *
 * :return: An object with getItem and setItem.
 */
function memory() {
  try {
    if (typeof localStorage !== "undefined" && localStorage) {
      return localStorage;
    }
  } catch {
    // Some browsers throw when storage is blocked.
  }
  if (!memory.store) {
    memory.store = new Map();
  }
  return {
    getItem: (key) => (memory.store.has(key) ? memory.store.get(key) : null),
    setItem: (key, value) => memory.store.set(key, String(value)),
  };
}

/**
 * The one page object. The actions module and site.js import this module by
 * the same URL the page uses, so they share this object.
 */
export class Desk {
  static page = new DeskPage();
}

if (typeof window !== "undefined") {
  Desk.page.bind();
}
