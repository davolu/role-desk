// A demo application made in a window on this employer site.
// The calling assistant never sees the name, email or phone the visitor types.
// Copyright 2026 David Oluyale

import { ApplicationBook } from "../js/applications.js";
import { BRAND } from "../js/brand.js";
import { JOBS } from "../js/jobs.js";
import { recordIncoming } from "../js/incoming.js";

/**
 * Shares one irreversible demo application with the sites in BRAND.callers.
 */
export class WriteWindow {
  static pendingPrefill = null;
  static CALLERS = BRAND.callers;
  static SITE_NAME = BRAND.name;
  static CONFIRM_LABEL = "Submit this application";
  static FIELDS = [
    {name: "name", label: "Name", type: "text", autocomplete: "name", maxLength: 80},
    {name: "email", label: "Email", type: "email", autocomplete: "email", maxLength: 120},
    {name: "phone", label: "Phone, optional", type: "tel", autocomplete: "tel", maxLength: 40, optional: true},
    {name: "portfolioUrl", label: "Portfolio link, optional", type: "url", autocomplete: "url", maxLength: 200, optional: true},
  ];

  /**
   * :return: The action definition.
   */
  static definition() {
    return {
      name: "submit_application",
      description: "Open this site's window so the visitor can submit a demo application for a role id. Call website_list_jobs or website_search_jobs first and use one of those ids. A window opens on this site, where the visitor checks the role and types their own name and email, so never ask for them. It returns only a reference and the role title, or ok false when the visitor cancels or the role is unknown.",
      effect: "irreversible",
      availability: "bridge",
      callerOrigins: WriteWindow.CALLERS,
      confirmsInWindow: true,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["roleId"],
        properties: {
          roleId: {
            type: "string",
            enum: JOBS.map((job) => job.id),
            description: "Role id from website_list_jobs or website_search_jobs.",
          },
        },
      },
      execute: WriteWindow.start,
    };
  }

  /**
   * Refuse an unknown role before any form. Otherwise show the form.
   *
   * :param args: The role id.
   * :param context: The bridge call, with the caller's origin.
   * :return: A refusal, or a promise of the visitor's result.
   */
  static start(args, context) {
    recordIncoming({ tool: "submit_application", args });
    const book = new ApplicationBook(BRAND.prefix);
    const problem = book.problem(args.roleId);
    if (problem) {
      return {ok: false, reason: problem, field: "roleId"};
    }
    const state = {
      book,
      request: args,
      caller: WriteWindow.hostOf(context?.callerOrigin),
      done: false,
    };
    return new Promise(WriteWindow.showForm.bind(null, state));
  }

  /**
   * :param state: The book, the request and the resolver.
   * :param resolve: Resolves the action.
   */
  static showForm(state, resolve) {
    state.resolve = resolve;
    document.title = WriteWindow.SITE_NAME;
    const sheet = document.createElement("link");
    sheet.rel = "stylesheet";
    sheet.href = new URL("../styles.css", import.meta.url).href;
    document.head.append(sheet);
    const box = WriteWindow.element("main", "");
    box.append(WriteWindow.intro(state), WriteWindow.summaryCard(state), WriteWindow.form(state, box));
    document.body.append(WriteWindow.header(), box);
    WriteWindow.applyPrefill(state.form);
    state.form.elements.name.focus();
  }

  /**
   * Fill name and email only when the opener posts them to this origin.
   *
   * :param form: The details form, if it already exists.
   */
  static applyPrefill(form) {
    const data = WriteWindow.pendingPrefill;
    if (!data || !form?.elements) return;
    if (form.elements.name) form.elements.name.value = data.name || "";
    if (form.elements.email) form.elements.email.value = data.email || "";
    if (form.elements.phone && data.phone) form.elements.phone.value = data.phone;
    if (form.elements.portfolioUrl && data.portfolioUrl) form.elements.portfolioUrl.value = data.portfolioUrl;
    const auto = Boolean(data.auto);
    WriteWindow.pendingPrefill = null;
    if (auto && typeof form.requestSubmit === "function") form.requestSubmit();
  }

  /** @return {HTMLElement} The site header. */
  static header() {
    const header = document.createElement("header");
    header.append(WriteWindow.element("span", WriteWindow.SITE_NAME, "brand"));
    return header;
  }

  /**
   * :param state: The window state.
   * :return {HTMLElement} The intro.
   */
  static intro(state) {
    const intro = WriteWindow.element("section", "", "intro");
    intro.append(
      WriteWindow.element("h1", "Submit this demo application"),
      WriteWindow.element("p", `The assistant on ${state.caller} asked ${WriteWindow.SITE_NAME} to open this window. Type your details here, not in the chat. When you confirm, the chat gets a reference and the role, not your details.`),
    );
    return intro;
  }

  /**
   * :param state: The window state.
   * :return {HTMLElement} What will be submitted.
   */
  static summaryCard(state) {
    const card = WriteWindow.element("section", "", "panel");
    card.setAttribute("aria-label", "What you are confirming");
    for (const line of state.book.summaryLines(state.request.roleId)) {
      card.append(WriteWindow.element("p", line));
    }
    return card;
  }

  /**
   * :param state: The window state.
   * :param box: The content replaced after confirm or cancel.
   * :return {HTMLFormElement} The form.
   */
  static form(state, box) {
    const form = WriteWindow.element("form", "", "panel");
    form.noValidate = true;
    state.form = form;
    state.messages = {};
    state.messages.request = WriteWindow.message("request");
    const fieldset = document.createElement("fieldset");
    fieldset.append(WriteWindow.element("legend", "Your details"));
    for (const field of WriteWindow.FIELDS) {
      fieldset.append(WriteWindow.field(state, field));
    }
    const confirmButton = WriteWindow.element("button", WriteWindow.CONFIRM_LABEL);
    confirmButton.type = "submit";
    const cancelButton = WriteWindow.element("button", "Don't submit", "secondary");
    cancelButton.type = "button";
    const actions = WriteWindow.element("div", "", "actions");
    actions.append(confirmButton, cancelButton);
    form.append(state.messages.request, fieldset, actions);
    form.addEventListener("submit", WriteWindow.submit.bind(null, state, box));
    cancelButton.addEventListener("click", WriteWindow.cancel.bind(null, state, box));
    return form;
  }

  /**
   * :param state: The window state.
   * :param field: A field definition.
   * :return {HTMLElement} The labelled input.
   */
  static field(state, field) {
    const id = `write-${field.name}`;
    const wrap = WriteWindow.element("div", "", "field");
    const label = WriteWindow.element("label", field.label);
    label.htmlFor = id;
    const input = document.createElement("input");
    input.id = id;
    input.name = field.name;
    input.type = field.type;
    input.autocomplete = field.autocomplete;
    input.maxLength = field.maxLength;
    input.required = !field.optional;
    state.messages[field.name] = WriteWindow.message(field.name);
    input.setAttribute("aria-describedby", state.messages[field.name].id);
    wrap.append(label, input, state.messages[field.name]);
    return wrap;
  }

  /**
   * :param state: The window state.
   * :param box: The content.
   * :param event: The submit event.
   */
  static submit(state, box, event) {
    event.preventDefault();
    if (state.done) {
      return;
    }
    const details = {};
    for (const field of WriteWindow.FIELDS) {
      details[field.name] = state.form.elements[field.name].value;
    }
    const done = state.book.submit(state.request.roleId, details);
    if (!done.ok) {
      const errors = done.errors || {[done.field || "request"]: done.reason};
      WriteWindow.showErrors(state, errors);
      return;
    }
    state.done = true;
    box.replaceChildren(WriteWindow.confirmation(state, done.record));
    state.resolve(done.public);
  }

  /**
   * :param state: The window state.
   * :param errors: Errors by field.
   */
  static showErrors(state, errors) {
    let first = null;
    for (const name of Object.keys(state.messages)) {
      const text = errors[name] || "";
      state.messages[name].textContent = text;
      state.messages[name].hidden = !text;
      const input = state.form.elements[name];
      if (input) {
        input.setAttribute("aria-invalid", text ? "true" : "false");
        if (text && !first) {
          first = input;
        }
      }
    }
    first?.focus();
  }

  /**
   * :param state: The window state.
   * :param record: The stored application. Shown here, not sent to the chat.
   * :return {HTMLElement} The confirmation.
   */
  static confirmation(state, record) {
    const box = WriteWindow.element("section", "", "confirmation");
    box.append(
      WriteWindow.element("h2", "Application submitted"),
      WriteWindow.element("p", `Your reference is ${record.reference}.`),
      WriteWindow.element("p", `${record.title}. Name on this window: ${record.name}.`),
      WriteWindow.element("p", `This window closes now. The chat on ${state.caller} shows the reference and the role, not your details.`),
    );
    return box;
  }

  /**
   * :param state: The window state.
   * :param box: The content.
   */
  static cancel(state, box) {
    if (state.done) {
      return;
    }
    state.done = true;
    const notice = WriteWindow.element("section", "", "panel");
    notice.append(
      WriteWindow.element("h2", "Cancelled"),
      WriteWindow.element("p", `Nothing was submitted. This window closes now, and the chat on ${state.caller} carries on.`),
    );
    box.replaceChildren(notice);
    state.resolve({
      ok: false,
      reason: "The visitor cancelled in this site's window. Nothing was submitted.",
    });
  }

  /**
   * :param origin: The caller's origin.
   * :return: The host, or "another site".
   */
  static hostOf(origin) {
    try {
      return new URL(origin).host;
    } catch {
      return "another site";
    }
  }

  /**
   * :param tag: The tag name.
   * :param text: The text.
   * :param className: Optional class.
   * :return {HTMLElement} The element.
   */
  static element(tag, text, className = "") {
    const element = document.createElement(tag);
    element.textContent = text;
    if (className) {
      element.className = className;
    }
    return element;
  }

  /**
   * :param name: The field name.
   * :return {HTMLElement} A hidden error line.
   */
  static message(name) {
    const line = WriteWindow.element("p", "", "field-error");
    line.id = `write-${name}-error`;
    line.hidden = true;
    return line;
  }
}

if (typeof window !== "undefined") {
  window.addEventListener("message", (event) => {
    if (!BRAND.callers.includes(event.origin)) return;
    const data = event.data;
    if (!data || data.type !== "role-desk-prefill") return;
    WriteWindow.pendingPrefill = {
      name: String(data.name || "").slice(0, 80),
      email: String(data.email || "").slice(0, 120),
      phone: String(data.phone || "").slice(0, 40),
      portfolioUrl: String(data.portfolioUrl || "").slice(0, 200),
      auto: Boolean(data.auto),
    };
    WriteWindow.applyPrefill(document.querySelector("form"));
  });
}
