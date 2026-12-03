// Demo applications. A receipt given to an agent omits the visitor's details.
// Copyright 2026 David Oluyale

import { BRAND } from "./brand.js";
import { jobById } from "./jobs.js";

/**
 * The receipt an agent is allowed to see.
 *
 * :param record: The stored application.
 * :return: Reference, role and summary. No name, email, phone or portfolio.
 */
export function publicReceipt(record) {
  return {
    ok: true,
    reference: record.reference,
    roleId: record.roleId,
    title: record.title,
    summary: `Demo application filed for ${record.title}.`,
    note: "The visitor checked it on this site. This receipt has no name, email or phone.",
  };
}

/**
 * Checks and stores demo applications for one page or one apply window.
 */
export class ApplicationBook {
  /**
   * :param prefix: The reference prefix, such as HL.
   */
  constructor(prefix = BRAND.prefix) {
    this.prefix = prefix;
    this.records = [];
  }

  /**
   * :param roleId: A role id.
   * :return: The role, or null.
   */
  role(roleId) {
    return jobById(String(roleId || "").trim());
  }

  /**
   * :param roleId: A role id.
   * :return: A refusal reason, or "".
   */
  problem(roleId) {
    if (!this.role(roleId)) {
      return "That role is not on this board.";
    }
    return "";
  }

  /**
   * Lines the apply window shows before the visitor confirms.
   *
   * :param roleId: A role id.
   * :return: The lines.
   */
  summaryLines(roleId) {
    const role = this.role(roleId);
    if (!role) {
      return ["That role is not on this board."];
    }
    const credential = role.credential === "portfolio"
      ? "A portfolio is accepted instead of a degree."
      : "This role asks for a degree.";
    return [
      role.title,
      role.location,
      credential,
      role.requirements,
      role.band,
      BRAND.policy,
    ];
  }

  /**
   * Check the details the visitor typed. Does not store anything.
   *
   * :param details: name, email, phone, portfolioUrl.
   * :return: Errors by field. Empty when the details are acceptable.
   */
  detailErrors(details) {
    const errors = {};
    const name = String(details?.name || "").trim();
    const email = String(details?.email || "").trim();
    const phone = String(details?.phone || "").trim();
    const portfolio = String(details?.portfolioUrl || "").trim();
    if (!name) {
      errors.name = "Enter your name.";
    } else if (name.length > 80) {
      errors.name = "Name must be 80 characters or fewer.";
    }
    if (!email.includes("@") || !email.includes(".") || email.startsWith("@") || email.endsWith(".")) {
      errors.email = "Enter an email address.";
    } else if (email.length > 120) {
      errors.email = "Email must be 120 characters or fewer.";
    }
    if (phone && !/^[0-9+().\-\s]{7,40}$/.test(phone)) {
      errors.phone = "Enter a phone number, or leave it blank.";
    }
    if (portfolio && !/^https?:\/\/\S+$/.test(portfolio)) {
      errors.portfolioUrl = "Enter a portfolio link starting with http, or leave it blank.";
    } else if (portfolio.length > 200) {
      errors.portfolioUrl = "Portfolio link must be 200 characters or fewer.";
    }
    return errors;
  }

  /**
   * Store one demo application after the checks pass.
   *
   * :param roleId: The role.
   * :param details: The visitor's details.
   * :return: A refusal, or the stored record and the public receipt.
   */
  submit(roleId, details) {
    const problem = this.problem(roleId);
    if (problem) {
      return {ok: false, reason: problem, field: "roleId"};
    }
    const errors = this.detailErrors(details);
    const field = Object.keys(errors)[0];
    if (field) {
      return {ok: false, reason: errors[field], field, errors};
    }
    const role = this.role(roleId);
    const record = {
      reference: `${this.prefix}-${1001 + this.records.length}`,
      roleId: role.id,
      title: role.title,
      name: String(details.name).trim(),
      email: String(details.email).trim(),
      phone: String(details.phone || "").trim(),
      portfolioUrl: String(details.portfolioUrl || "").trim(),
    };
    this.records.push(record);
    return {ok: true, record, public: publicReceipt(record)};
  }
}
