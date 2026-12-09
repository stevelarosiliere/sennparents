import { preloadQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { GroupsProvider } from "@/components/GroupsProvider";

/** Server wrapper: preload the group list for the client page inside. */
export default async function WithGroups({ children }: { children: React.ReactNode }) {
  const groups = await preloadQuery(api.groups.list, {});
  return <GroupsProvider preloaded={groups}>{children}</GroupsProvider>;
}
