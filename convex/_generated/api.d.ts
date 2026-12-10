/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as functions_auth from "../functions/auth.js";
import type * as functions_city from "../functions/city.js";
import type * as functions_concert from "../functions/concert.js";
import type * as functions_country from "../functions/country.js";
import type * as functions_homepage from "../functions/homepage.js";
import type * as functions_image from "../functions/image.js";
import type * as functions_place from "../functions/place.js";
import type * as functions_route from "../functions/route.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  "functions/auth": typeof functions_auth;
  "functions/city": typeof functions_city;
  "functions/concert": typeof functions_concert;
  "functions/country": typeof functions_country;
  "functions/homepage": typeof functions_homepage;
  "functions/image": typeof functions_image;
  "functions/place": typeof functions_place;
  "functions/route": typeof functions_route;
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
  r2: import("@convex-dev/r2/_generated/component.js").ComponentApi<"r2">;
};
