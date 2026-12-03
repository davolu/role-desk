// Registers this careers page's operations with the agent runtime.
// Copyright 2026 David Oluyale

import { Careers } from "./js/careers.js";
import { JOBS } from "./js/jobs.js";

const ROLE_IDS = JOBS.map((job) => job.id);

/**
 * Actions the careers assistant can call on this page.
 * submit_application is not here: other sites use the bridge window.
 */
class SiteActions {
  /**
   * :param actions: The runtime registry facade.
   */
  static registerActions(actions) {
    actions.register(SiteActions.readBoardAction());
    actions.register(SiteActions.listAction());
    actions.register(SiteActions.searchAction());
    actions.register(SiteActions.getAction());
    actions.register(SiteActions.chooseAction());
    actions.register(SiteActions.applyAction());
  }

  /** @return {object} The board read. */
  static readBoardAction() {
    return {
      name: "read_board",
      description: "Read the public roles, the selected role, the apply form the visitor typed on this page, and this visitor's demo application receipts. Receipts have no name, email or phone. Call it before answering about the board, and again before website_apply_for_role.",
      effect: "read",
      inputSchema: {type: "object", properties: {}, additionalProperties: false},
      execute: () => Careers.page.readBoard(),
    };
  }

  /** @return {object} Every public role. */
  static listAction() {
    return {
      name: "list_jobs",
      description: "List every public role on this board, with location, level, credential and requirements. Changes nothing.",
      effect: "read",
      inputSchema: {type: "object", properties: {}, additionalProperties: false},
      execute: () => Careers.page.listJobs(),
    };
  }

  /** @return {object} A filtered read. */
  static searchAction() {
    return {
      name: "search_jobs",
      description: "Search public roles by text, level, remote, location or credential. Omit a filter to leave it open. Changes nothing on the page. Does not submit an application.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          text: {type: "string", maxLength: 80, description: "Words to find in the title, skills or requirements."},
          level: {type: "string", enum: ["junior", "mid", "senior"], description: "Limit to this level."},
          remote: {type: "boolean", description: "True for remote roles, false for roles that are not remote."},
          location: {type: "string", maxLength: 80, description: "Text the location line must contain, such as Lagos."},
          credential: {type: "string", enum: ["portfolio", "degree"], description: "portfolio when a portfolio is accepted instead of a degree."},
        },
      },
      execute: (args) => Careers.page.searchJobs(args),
    };
  }

  /** @return {object} One role. */
  static getAction() {
    return {
      name: "get_job",
      description: "Read one public role by id, including what it asks for. Changes nothing. Call it before describing requirements.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["roleId"],
        properties: {
          roleId: {type: "string", enum: ROLE_IDS, description: "Role id from website_list_jobs or website_search_jobs."},
        },
      },
      execute: (args) => Careers.page.getJob(args.roleId),
    };
  }

  /** @return {object} Show a role on the page. */
  static chooseAction() {
    return {
      name: "choose_role",
      description: "Show this role in the detail panel. Call it only when the visitor asks to open a role on the page. Does not submit an application.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["roleId"],
        properties: {
          roleId: {type: "string", enum: ROLE_IDS, description: "Role id from website_list_jobs or website_search_jobs."},
        },
      },
      execute: (args) => Careers.page.chooseRole(args.roleId),
    };
  }

  /** @return {object} The irreversible demo application on this page. */
  static applyAction() {
    return {
      name: "apply_for_role",
      description: "Submit a demo application for a role id. Call it only when the visitor asks. Use the name and email they typed on this page, from website_read_board. Do not invent them. The browser asks the visitor to confirm. Returns a reference and the role, not a copy of the email.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["roleId", "name", "email"],
        properties: {
          roleId: {type: "string", enum: ROLE_IDS, description: "Role id from the board."},
          name: {type: "string", minLength: 1, maxLength: 80, description: "Name the visitor typed on this page."},
          email: {type: "string", minLength: 3, maxLength: 120, description: "Email the visitor typed on this page."},
          phone: {type: "string", maxLength: 40, description: "Phone the visitor typed, or empty."},
          portfolioUrl: {type: "string", maxLength: 200, description: "Portfolio link the visitor typed, or empty."},
        },
      },
      execute: (args) => Careers.page.applyForRole(args),
    };
  }
}

export const registerActions = SiteActions.registerActions;
