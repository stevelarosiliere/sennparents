/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as announcements from "../announcements.js";
import type * as asks from "../asks.js";
import type * as contact from "../contact.js";
import type * as donors from "../donors.js";
import type * as email from "../email.js";
import type * as events from "../events.js";
import type * as groupLinks from "../groupLinks.js";
import type * as groups from "../groups.js";
import type * as http from "../http.js";
import type * as lib_access from "../lib/access.js";
import type * as lib_emailTemplate from "../lib/emailTemplate.js";
import type * as lib_groupSeed from "../lib/groupSeed.js";
import type * as lib_groups from "../lib/groups.js";
import type * as lib_names from "../lib/names.js";
import type * as lib_notify from "../lib/notify.js";
import type * as lib_sampleData from "../lib/sampleData.js";
import type * as lib_spanish from "../lib/spanish.js";
import type * as migrations from "../migrations.js";
import type * as seed from "../seed.js";
import type * as subscribers from "../subscribers.js";
import type * as crons from "../crons.js";
import type * as schoolCalendar from "../schoolCalendar.js";
import type * as translate from "../translate.js";
import type * as users from "../users.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  announcements: typeof announcements;
  asks: typeof asks;
  contact: typeof contact;
  donors: typeof donors;
  email: typeof email;
  events: typeof events;
  groupLinks: typeof groupLinks;
  groups: typeof groups;
  http: typeof http;
  "lib/access": typeof lib_access;
  "lib/emailTemplate": typeof lib_emailTemplate;
  "lib/groupSeed": typeof lib_groupSeed;
  "lib/groups": typeof lib_groups;
  "lib/names": typeof lib_names;
  "lib/notify": typeof lib_notify;
  "lib/sampleData": typeof lib_sampleData;
  "lib/spanish": typeof lib_spanish;
  migrations: typeof migrations;
  seed: typeof seed;
  subscribers: typeof subscribers;
  crons: typeof crons;
  schoolCalendar: typeof schoolCalendar;
  translate: typeof translate;
  users: typeof users;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  resend: import("@convex-dev/resend/_generated/component.js").ComponentApi<"resend">;
};
