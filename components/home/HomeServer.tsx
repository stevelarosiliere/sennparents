import { preloadQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { GroupsProvider } from "@/components/GroupsProvider";
import UmbrellaHome from "@/components/home/UmbrellaHome";
import { chicagoToday } from "@/lib/time";

/* Server half of the homepage: preloads groups, asks, and donors so they
   are in the first HTML (and stay live after). Shared by / and /es. */
export default async function HomeServer() {
  const [groups, asks, donors] = await Promise.all([
    preloadQuery(api.groups.list, {}),
    preloadQuery(api.asks.listOpen, { today: chicagoToday() }),
    preloadQuery(api.donors.listVisible, {}),
  ]);
  return (
    <GroupsProvider preloaded={groups}>
      <UmbrellaHome preloadedAsks={asks} preloadedDonors={donors} />
    </GroupsProvider>
  );
}
