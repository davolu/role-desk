// Careers page. The assistant and the form call these methods.
// Copyright 2026 David Oluyale

import { ApplicationBook, publicReceipt } from "./applications.js";
import { BRAND } from "./brand.js";
import { JOBS, jobById, publicJob } from "./jobs.js";
import { searchJobs } from "./search.js";

/**
 * The careers board: public roles, the visible selection, and demo applications.
 */
export class CareersPage {
  constructor() {
    this.book = new ApplicationBook(BRAND.prefix);
    this.selectedId = "";
    this.status = "";
  }

  /**
   * The board, the form the visitor typed, and this visitor's own receipts.
   * Receipts omit name, email and phone. The form values are included so the
   * assistant on this page can submit what the visitor typed here.
   *
   * :return: The page state.
   */
  readBoard() {
    const selected = this.selectedId ? jobById(this.selectedId) : null;
    return {
      ok: true,
      employer: BRAND.name,
      policy: BRAND.policy,
      cannot: [...BRAND.cannot],
      jobs: JOBS.map(publicJob),
      selected: selected ? publicJob(selected) : null,
      form: this.formValues(),
      applications: this.book.records.map(publicReceipt),
    };
  }

  /**
   * List every public role.
   *
   * :return: The roles.
   */
  listJobs() {
    return {ok: true, jobs: JOBS.map(publicJob)};
  }

  /**
   * Search without changing the page.
   *
   * :param query: The filters.
   * :return: The matching roles.
   */
  searchJobs(query) {
    return {ok: true, jobs: searchJobs(JOBS, query)};
  }

  /**
   * One role, or a refusal. Changes nothing.
   *
   * :param roleId: The role id.
   * :return: The role, or ok false.
   */
  getJob(roleId) {
    const job = jobById(roleId);
    if (!job) {
      return {ok: false, reason: "That role is not on this board.", field: "roleId"};
    }
    return {ok: true, job: publicJob(job)};
  }

  /**
   * Show one role in the detail panel. The visitor can choose another.
   *
   * :param roleId: The role id.
   * :return: The updated board, or a refusal.
   */
  chooseRole(roleId) {
    const job = jobById(roleId);
    if (!job) {
      return {ok: false, reason: "That role is not on this board.", field: "roleId"};
    }
    this.selectedId = job.id;
    this.status = "";
    this.render();
    return this.readBoard();
  }

  /**
   * Check an application without storing it.
   *
   * :param args: roleId, name, email, phone, portfolioUrl.
   * :return: The details the dialog shows, or a refusal.
   */
  checkApply(args) {
    const problem = this.book.problem(args?.roleId);
    if (problem) {
      return {ok: false, reason: problem, field: "roleId"};
    }
    const errors = this.book.detailErrors(args || {});
    const field = Object.keys(errors)[0];
    if (field) {
      return {ok: false, reason: errors[field], field, errors};
    }
    const role = this.book.role(args.roleId);
    return {
      ok: true,
      title: role.title,
      location: role.location,
      name: String(args.name).trim(),
      email: String(args.email).trim(),
      phone: String(args.phone || "").trim(),
      portfolioUrl: String(args.portfolioUrl || "").trim(),
    };
  }

  /**
   * Store a demo application. A refusal changes nothing.
   *
   * :param args: The same fields as checkApply.
   * :return: The public receipt, or a refusal.
   */
  applyForRole(args) {
    const check = this.checkApply(args);
    if (!check.ok) {
      this.status = check.reason;
      this.render();
      return {ok: false, reason: check.reason, field: check.field};
    }
    const done = this.book.submit(args.roleId, args);
    if (!done.ok) {
      this.status = done.reason;
      this.render();
      return done;
    }
    this.selectedId = done.record.roleId;
    this.status = "";
    this.render();
    return done.public;
  }

  /**
   * Submit the page's own form through applyForRole.
   *
   * :return: The receipt or refusal.
   */
  submitForm() {
    return this.applyForRole(this.formValues());
  }

  /**
   * Read the form. Missing fields are empty.
   *
   * :return: The form values.
   */
  formValues() {
    const value = (id) => document.getElementById(id)?.value || "";
    return {
      roleId: value("apply-role"),
      name: value("apply-name"),
      email: value("apply-email"),
      phone: value("apply-phone"),
      portfolioUrl: value("apply-portfolio"),
    };
  }

  /**
   * Run the page's search controls and show the matches.
   *
   * :return: The matches.
   */
  searchFromForm() {
    const value = (id) => document.getElementById(id)?.value || "";
    const remote = value("filter-remote");
    const query = {
      text: value("filter-query"),
      level: value("filter-level"),
      location: value("filter-location"),
      credential: value("filter-credential"),
    };
    if (remote === "yes") query.remote = true;
    if (remote === "no") query.remote = false;
    const result = this.searchJobs(query);
    const list = document.getElementById("job-list");
    if (list) showJobs(list, result.jobs, "No roles match those filters.");
    return result;
  }

  /**
   * Draw the board.
   */
  render() {
    const list = document.getElementById("job-list");
    const detail = document.getElementById("job-detail");
    const applications = document.getElementById("applications");
    const status = document.getElementById("apply-status");
    const policies = document.getElementById("policies");
    const selected = this.selectedId ? jobById(this.selectedId) : null;
    const roleSelect = document.getElementById("apply-role");
    if (roleSelect && this.selectedId) {
      roleSelect.value = this.selectedId;
    }
    if (list && !list.dataset.filtered) {
      showJobs(list, JOBS, "No roles are published.");
    }
    if (detail) {
      const summary = selected
        ? `${selected.title}\n${selected.location}\n${selected.requirements}\n${selected.band}`
        : "Choose a role to read what it asks for.";
      detail.textContent = summary;
      paint(detail, [selected ? detailCard(selected) : el("p", summary, "empty-note")]);
    }
    if (applications) {
      const summary = this.book.records.length
        ? this.book.records.map((record) => `${record.reference}: ${record.title} — ${record.name}`).join("\n")
        : "No demo application yet.";
      applications.textContent = summary;
      paint(applications, this.book.records.length
        ? this.book.records.map((record) => el("p", `${record.reference}: ${record.title} — ${record.name}`, "receipt"))
        : [el("p", "No demo application yet.", "empty-note")]);
    }
    if (status) {
      status.textContent = this.status;
    }
    if (policies) {
      policies.textContent = `${BRAND.policy} This board cannot ${BRAND.cannot.join(", ")}.`;
    }
  }

  /**
   * Wire the page buttons. Handlers call the same methods as the assistant.
   */
  bind() {
    this.render();
    const search = document.getElementById("search-jobs");
    if (search) {
      search.addEventListener("click", () => {
        const list = document.getElementById("job-list");
        if (list) list.dataset.filtered = "yes";
        this.searchFromForm();
      });
    }
    const form = document.getElementById("apply-form");
    if (form) {
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const result = this.submitForm();
        const status = document.getElementById("apply-status");
        if (status && !result.ok) {
          status.textContent = result.reason;
        }
      });
    }
  }
}

/**
 * The one page object, shared by the page and the actions module.
 */
/**
 * Show roles as text first, then as cards in the browser.
 *
 * :param list: The list element.
 * :param jobs: Raw or public roles.
 * :param empty: The message when there are none.
 */
function showJobs(list, jobs, empty) {
  const summary = jobs.length
    ? jobs.map((job) => `${job.title} — ${job.location}`).join("\n")
    : empty;
  list.textContent = summary;
  paint(list, jobs.length ? jobs.map(jobCard) : [el("p", empty, "empty-note")]);
}

/**
 * :param host: The element.
 * :param nodes: The nodes to show.
 */
function paint(host, nodes) {
  if (typeof host.replaceChildren === "function") host.replaceChildren(...nodes);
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
 * :param job: A role.
 * :return: A card.
 */
function jobCard(job) {
  const card = el("article", "", "job-card");
  const head = el("div", "", "job-card-head");
  head.append(el("span", monogram(job.title), "logo"));
  const titles = el("div", "", "");
  titles.append(el("h3", job.title), el("p", job.location || "", "meta"));
  head.append(titles);
  const tags = el("div", "", "tags");
  tags.append(el("span", job.level || "role", "tag"));
  tags.append(el("span", job.remote ? "Remote" : "On site", "tag"));
  tags.append(el("span", job.credential === "portfolio" ? "Portfolio ok" : "Degree", "tag"));
  if (job.band) tags.append(el("span", job.band, "tag muted"));
  card.append(head, tags);
  return card;
}

/**
 * :param job: The selected role.
 * :return: The detail card.
 */
function detailCard(job) {
  const card = el("article", "", "detail-card");
  card.append(
    el("h3", job.title),
    el("p", job.location, "meta"),
    el("p", job.requirements, "why"),
    el("p", job.band, "meta"),
  );
  return card;
}

/**
 * :param name: A label.
 * :return: Initials.
 */
function monogram(name) {
  const parts = String(name || "H").split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] || "H") + (parts[1]?.[0] || "")).toUpperCase();
}

export class Careers {
  static page = new CareersPage();
}

if (typeof window !== "undefined") {
  Careers.page.bind();
}
