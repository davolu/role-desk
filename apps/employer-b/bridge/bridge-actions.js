// Reads, and the demo apply, shared with other agent sites.
// Copyright 2026 David Oluyale

import { BRAND } from "../js/brand.js";
import { JOBS, jobById, publicJob } from "../js/jobs.js";
import { searchJobs } from "../js/search.js";
import { WriteWindow } from "./write-window.js";
import { recordIncoming } from "../js/incoming.js";

/**
 * Shares the public board. Job facts are already on the public page, so reads
 * use every site. The apply window lists exact callers and is never "*".
 */
class BridgeActions {
  /** Public job text is already on the page. */
  static EVERY_SITE = ["*"];

  /**
   * :param actions: The runtime registry facade.
   */
  static registerActions(actions) {
    actions.register(BridgeActions.listAction());
    actions.register(BridgeActions.searchAction());
    actions.register(BridgeActions.getAction());
    actions.register(WriteWindow.definition());
  }

  /** @return {object} The shared list. */
  static listAction() {
    return {
      name: "list_jobs",
      description: "List every public role on this board, with location, level, credential and requirements. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {type: "object", properties: {}, additionalProperties: false},
      execute() {
        recordIncoming({ tool: "list_jobs", args: {} });
        return {
          ok: true,
          employer: BRAND.name,
          policy: BRAND.policy,
          jobs: JOBS.map(publicJob),
        };
      },
    };
  }

  /** @return {object} The shared search. */
  static searchAction() {
    return {
      name: "search_jobs",
      description: "Search public roles by text, level, remote, location or credential. Omit a filter to leave it open. Changes nothing. Does not submit an application.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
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
      execute(args) {
        recordIncoming({ tool: "search_jobs", args });
        return {ok: true, jobs: searchJobs(JOBS, args)};
      },
    };
  }

  /** @return {object} The shared role read. */
  static getAction() {
    return {
      name: "get_job",
      description: "Read one public role by id, including what it asks for. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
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
      execute(args) {
        recordIncoming({ tool: "get_job", args });
        const job = jobById(args.roleId);
        if (!job) {
          return {ok: false, reason: "That role is not on this board.", field: "roleId"};
        }
        return {ok: true, job: publicJob(job)};
      },
    };
  }
}

export const registerActions = BridgeActions.registerActions;
