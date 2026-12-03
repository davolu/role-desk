// Registers Role Desk operations with the agent runtime.
// Copyright 2026 David Oluyale

import { Desk } from "./js/desk.js";

const ROLE_FIELDS = {
  id: {type: "string", minLength: 1, maxLength: 40, description: "Role id from an employer tool result."},
  title: {type: "string", minLength: 1, maxLength: 120, description: "Role title from that result."},
  employer: {type: "string", maxLength: 80, description: "Employer name from that result."},
  level: {type: "string", enum: ["junior", "mid", "senior"], description: "Level from that result."},
  location: {type: "string", maxLength: 120, description: "Location text from that result."},
  remote: {type: "boolean", description: "True when the result says the role is remote."},
  credential: {type: "string", enum: ["portfolio", "degree"], description: "portfolio when a portfolio is accepted instead of a degree."},
  skills: {
    type: "array",
    maxItems: 8,
    items: {type: "string", maxLength: 40},
    description: "Skills named by the employer result.",
  },
  band: {type: "string", maxLength: 80, description: "Published band from that result, or empty."},
  requirements: {type: "string", maxLength: 400, description: "Requirement text from that result."},
  href: {type: "string", maxLength: 200, description: "Link to the role on the employer site."},
  score: {type: "number", description: "Score from website_rank_roles, when saving a ranked list."},
  reasons: {
    type: "array",
    maxItems: 12,
    items: {type: "string", maxLength: 160},
    description: "Reasons from website_rank_roles.",
  },
};

/**
 * Describes the desk's operations as actions.
 */
class SiteActions {
  /**
   * Register every desk action.
   *
   * :param actions: The runtime registry facade.
   */
  static registerActions(actions) {
    actions.register(SiteActions.readBriefAction());
    actions.register(SiteActions.readPublicAction());
    actions.register(SiteActions.rankAction());
    actions.register(SiteActions.applyRequestAction());
    actions.register(SiteActions.saveShortlistAction());
    actions.register(SiteActions.clearShortlistAction());
    actions.register(SiteActions.draftAction());
    actions.register(SiteActions.fileAction());
  }

  /** @return {object} The read of the saved desk, without contact fields. */
  static readBriefAction() {
    return {
      name: "read_brief",
      description: "Read the saved brief, partnerRequest, partner page links, shortlist, packet, filed packets and version. Call it before answering about the brief or the desk, and again in the same turn before website_file_packet. It never returns a name, email or phone.",
      effect: "read",
      inputSchema: {type: "object", properties: {}, additionalProperties: false},
      execute: () => Desk.page.readBrief(),
    };
  }

  /** @return {object} The public description other sites may also read. */
  static readPublicAction() {
    return {
      name: "read_public",
      description: "Read the public description of Role Desk and the employer page links. Changes nothing. Call it when you need the link to give a visitor.",
      effect: "read",
      inputSchema: {type: "object", properties: {}, additionalProperties: false},
      execute: () => Desk.page.readPublic(),
    };
  }

  /** @return {object} Rank roles without changing the page. */
  static rankAction() {
    return {
      name: "rank_roles",
      description: "Rank roles against the saved brief. Pass only roles returned by an employer tool. Returns scores and reasons. Does not change the desk. Does not contact an employer.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["roles"],
        properties: {
          roles: {
            type: "array",
            minItems: 1,
            maxItems: 12,
            items: {type: "object", additionalProperties: false, required: ["id", "title"], properties: ROLE_FIELDS},
            description: "Roles copied from employer tool results.",
          },
        },
      },
      execute: (args) => Desk.page.rankRoles(args.roles),
    };
  }

  /** @return {object} The apply sentence for a shortlisted role. */
  static applyRequestAction() {
    return {
      name: "apply_request",
      description: "Return the exact request sentence to send to that role's employer to open its apply window. Call it only for a role id on the shortlist. The sentence has the role id and no name, email or phone. Changes nothing.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["roleId"],
        properties: {
          roleId: {type: "string", minLength: 1, maxLength: 40, description: "Role id from the shortlist."},
        },
      },
      execute: (args) => Desk.page.applyRequest(args.roleId),
    };
  }

  /** @return {object} Save the shortlist. */
  static saveShortlistAction() {
    return {
      name: "save_shortlist",
      description: "Replace the visible shortlist with these roles. Call it only when the visitor asks to keep matches on the desk. Clears any unfiled packet. Returns the desk, including the new version.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["roles"],
        properties: {
          roles: {
            type: "array",
            minItems: 1,
            maxItems: 12,
            items: {type: "object", additionalProperties: false, required: ["id", "title"], properties: ROLE_FIELDS},
            description: "Roles to show, usually from website_rank_roles.",
          },
        },
      },
      execute: (args) => Desk.page.saveShortlist(args.roles),
    };
  }

  /** @return {object} Clear the shortlist. */
  static clearShortlistAction() {
    return {
      name: "clear_shortlist",
      description: "Remove the shortlist and any unfiled packet. Call it only when the visitor asks to clear the desk. Filed packets stay.",
      effect: "write",
      inputSchema: {type: "object", properties: {}, additionalProperties: false},
      execute: () => Desk.page.clearShortlist(),
    };
  }

  /** @return {object} Draft a packet. */
  static draftAction() {
    return {
      name: "draft_packet",
      description: "Draft an application packet for a role id on the shortlist. Call it only when the visitor asks. The note uses the brief and the role. It does not file the packet and does not contact the employer.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["roleId"],
        properties: {
          roleId: {type: "string", minLength: 1, maxLength: 40, description: "Role id from the shortlist."},
        },
      },
      execute: (args) => Desk.page.draftPacket(args.roleId),
    };
  }

  /** @return {object} File the packet on the desk. */
  static fileAction() {
    return {
      name: "file_packet",
      description: "File the drafted packet on this desk. In the turn you call it, first call website_read_brief and wait for its result: this needs its current version. The browser asks the visitor to confirm. Filing does not send a name, email or phone and does not submit anything to an employer. Returns the reference.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["roleId", "expectedVersion"],
        properties: {
          roleId: {type: "string", minLength: 1, maxLength: 40, description: "Role id of the packet on the desk."},
          expectedVersion: {type: "integer", minimum: 0, description: "The version from website_read_brief in this turn."},
        },
      },
      execute: (args) => Desk.page.filePacket(args),
    };
  }
}

export const registerActions = SiteActions.registerActions;
