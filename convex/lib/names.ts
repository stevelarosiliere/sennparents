import type { Doc } from "../_generated/dataModel";

type Named = Pick<Doc<"users">, "firstName" | "lastName" | "email">;

/** "Evan M." from first name plus last initial, or just "Evan". */
export function shortName(u: Named): string | undefined {
  const first = u.firstName?.trim();
  if (!first) return undefined;
  const last = u.lastName?.trim();
  return last ? `${first} ${last[0].toUpperCase()}.` : first;
}

/**
 * What to call a user on the site. Falls back to their email only for
 * accounts that haven't entered a name yet.
 */
export function displayName(u: Named | null | undefined): string {
  if (!u) return "Unknown";
  return shortName(u) ?? u.email ?? "Unnamed account";
}
