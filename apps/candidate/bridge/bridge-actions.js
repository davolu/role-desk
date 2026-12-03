// What other agent sites may read from Role Desk.
// The brief, the shortlist and contact stay on the visitor's own desk.
// Copyright 2026 David Oluyale

import { Desk } from "../js/desk.js";

/**
 * Shares the public description of the desk. Reads return only what the public
 * page shows, so every site may call them. This desk shares no write.
 */
class BridgeActions {
  /** Every site, because the result is the public page text and links. */
  static EVERY_SITE = ["*"];

  /**
   * Register the shared read.
   *
   * :param actions: The runtime registry facade.
   */
  static registerActions(actions) {
    actions.register(BridgeActions.readPublicAction());
  }

  /**
   * @return {object} The public read.
   */
  static readPublicAction() {
    return {
      name: "read_public",
      description: "Read the public description of Role Desk and the employer page links. Changes nothing. Does not return a brief, a shortlist, a packet, a name, an email or a phone.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {type: "object", properties: {}, additionalProperties: false},
      execute: () => Desk.page.readPublic(),
    };
  }
}

export const registerActions = BridgeActions.registerActions;
