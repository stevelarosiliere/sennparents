"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import DashboardShell from "@/components/staff/DashboardShell";
import GroupEvents from "@/components/staff/GroupEvents";
import GroupAnnouncements from "@/components/staff/GroupAnnouncements";
import GroupAsks from "@/components/staff/GroupAsks";
import GroupPageEditor from "@/components/staff/GroupPageEditor";
import GroupMessages from "@/components/staff/GroupMessages";
import GroupSubscribers from "@/components/staff/GroupSubscribers";
import GroupEmail from "@/components/staff/GroupEmail";
import GroupTeam from "@/components/staff/GroupTeam";

const TABS = [
  { key: "events", label: "Events", leadOnly: false },
  { key: "news", label: "Announcements", leadOnly: false },
  { key: "asks", label: "Asks & donors", leadOnly: false },
  { key: "page", label: "Group page", leadOnly: false },
  { key: "messages", label: "Messages", leadOnly: true },
  { key: "list", label: "Mailing list", leadOnly: true },
  { key: "email", label: "Send email", leadOnly: true },
  { key: "team", label: "Team", leadOnly: true },
] as const;
type Tab = (typeof TABS)[number]["key"];

function Workspace({ group, myEmail }: { group: string; myEmail?: string }) {
  const access = useQuery(api.users.myAccess);
  const g = useQuery(api.groups.get, { slug: group });
  const pending = useQuery(api.events.pendingCounts);
  const [tab, setTab] = useState<Tab>("events");

  /* Other pages link straight to a tab with ?tab=page */
  useEffect(() => {
    const want = new URLSearchParams(window.location.search).get("tab");
    if (want && TABS.some((t) => t.key === want)) setTab(want as Tab);
  }, []);

  if (access === undefined || g === undefined) return <p className="lede">Loading…</p>;
  const mine = access.isAdmin
    ? { group, role: "lead" as const }
    : access.groups.find((x) => x.group === group);
  if (!mine || g === null) {
    return (
      <div className="dash-card">
        <h3>{g ? `You're not on ${g.full}` : "There's no group at this address"}</h3>
        <p>
          Ask for access from <Link href="/dashboard">your dashboard</Link>.
        </p>
      </div>
    );
  }
  const isLead = mine.role === "lead";
  const tabs = TABS.filter((t) => isLead || !t.leadOnly);
  const waiting = pending?.find((p) => p.group === group)?.count ?? 0;

  return (
    <section>
      <span className="dash-role-tag">
        {access.isAdmin ? "Site admin" : isLead ? "Lead" : "Editor"}
      </span>
      <h2>
        <span className="dot" style={{ background: g.color, marginRight: "0.6rem" }}></span>
        {g.full}
        {g.archived ? (
          <span className="status-pill past" style={{ marginLeft: "0.6rem" }}>
            Archived
          </span>
        ) : null}
      </h2>
      <p className="lede">
        <Link href={`/groups/${group}`}>View the public page &rarr;</Link>
      </p>

      <div className="dash-tabs" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={tab === t.key}
            className="dash-tab"
            onClick={() => setTab(t.key)}
          >
            {t.label}
            {t.key === "events" && waiting ? (
              <span className="dash-badge" aria-label={`${waiting} waiting`}>
                {waiting}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {tab === "events" ? (
        <GroupEvents group={group} isAdmin={access.isAdmin} canReview={isLead} />
      ) : null}
      {tab === "news" ? <GroupAnnouncements group={group} /> : null}
      {tab === "asks" ? <GroupAsks group={group} /> : null}
      {tab === "page" ? (
        <GroupPageEditor slug={group} isLead={isLead} isAdmin={access.isAdmin} />
      ) : null}
      {tab === "messages" && isLead ? <GroupMessages group={group} /> : null}
      {tab === "list" && isLead ? <GroupSubscribers group={group} /> : null}
      {tab === "email" && isLead ? <GroupEmail group={group} myEmail={myEmail} /> : null}
      {tab === "team" && isLead ? <GroupTeam group={group} isAdmin={access.isAdmin} /> : null}
    </section>
  );
}

export default function GroupWorkspacePage() {
  const { slug } = useParams<{ slug: string }>();
  return (
    <DashboardShell backHref="/dashboard">
      {(_role, user) => <Workspace group={slug} myEmail={user.email} />}
    </DashboardShell>
  );
}
