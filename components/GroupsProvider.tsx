"use client";

import { createContext, useContext, useMemo } from "react";
import {
  usePreloadedQuery,
  useQuery,
  type Preloaded,
} from "convex/react";
import { api } from "@/convex/_generated/api";
import { useLang } from "@/lib/i18n";
import { groupTools, type Group } from "@/lib/umbrella-data";

const GroupsContext = createContext<Group[] | null>(null);

/** Server pages preload the group list so it's in the first HTML. */
export function GroupsProvider({
  preloaded,
  children,
}: {
  preloaded: Preloaded<typeof api.groups.list>;
  children: React.ReactNode;
}) {
  const groups = usePreloadedQuery(preloaded);
  return (
    <GroupsContext.Provider value={groups}>{children}</GroupsContext.Provider>
  );
}

/** Active groups in display order. Undefined while loading. */
export function useGroups(): Group[] | undefined {
  const preloaded = useContext(GroupsContext);
  const live = useQuery(api.groups.list, preloaded ? "skip" : {});
  return preloaded ?? live;
}

/** Name, color, and tier lookups in the current language. */
export function useGroupTools() {
  const groups = useGroups();
  const lang = useLang();
  return useMemo(() => groupTools(groups ?? [], lang), [groups, lang]);
}
