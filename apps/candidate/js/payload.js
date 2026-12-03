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
 * :param contact: Name and email from this desk.
 * :return: A message with those two fields, nothing else.
 */
export function prefillMessage(contact) {
  return {
    type: "role-desk-prefill",
    name: String(contact?.name || "").slice(0, 80),
    email: String(contact?.email || "").slice(0, 120),
  };
}
