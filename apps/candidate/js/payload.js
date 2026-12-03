// Checks whether a value destined for another site contains contact details.
// Copyright 2026 David Oluyale

const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const PHONE = /\+?\d[\d\s().-]{7,}\d/;

/**
 * True when the JSON of a payload contains an email address or a phone-like number.
 *
 * :param value: Any JSON value.
 * :return: Whether personal contact text is present.
 */
export function payloadHasPersonalData(value) {
  const text = JSON.stringify(value ?? null);
  return EMAIL.test(text) || PHONE.test(text);
}

/**
 * The message posted only to an employer window after the visitor agrees to share.
 *
 * :param contact: Name, email, and optional phone, portfolio link, and auto flag.
 * :return: A message for that window. It is never a tool result.
 */
export function prefillMessage(contact) {
  const message = {
    type: "role-desk-prefill",
    name: String(contact?.name || "").slice(0, 80),
    email: String(contact?.email || "").slice(0, 120),
  };
  const phone = String(contact?.phone || "").trim().slice(0, 40);
  const portfolio = String(contact?.portfolioUrl || "").trim().slice(0, 200);
  if (phone) message.phone = phone;
  if (portfolio) message.portfolioUrl = portfolio;
  if (contact?.auto) message.auto = true;
  return message;
}
