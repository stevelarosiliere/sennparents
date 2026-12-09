"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import DashboardShell from "@/components/staff/DashboardShell";
import AccessRequests from "@/components/staff/AccessRequests";
import RequestGroup from "@/components/staff/RequestGroup";
import SubmissionCard from "@/components/staff/SubmissionCard";
import { useGroupTools } from "@/components/GroupsProvider";
import type { GroupSlug } from "@/lib/umbrella-data";

/** Submissions where the parent picked "Not sure". Admins sort these. */
function UnsortedQueue() {
  const rows = useQuery(api.events.listUnsorted);
  if (!rows?.length) return null;
  return (
    <div className="dash-section">
      <h3>Events waiting for a group ({rows.length})</h3>
      <p style={{ color: "var(--ink-60)", marginBottom: "0.9rem" }}>
        The parent wasn&apos;t sure which group these belong to. Pick one and approve,
        or turn it down.
      </p>
      {rows.map((e) => (
        <SubmissionCard key={e._id} e={e} canReview needsGroup />
      ))}
    </div>
  );
}

function Dashboard({ requestedGroup }: { requestedGroup?: GroupSlug }) {
  const access = useQuery(api.users.myAccess);
  const pending = useQuery(api.events.pendingCounts);
  const tools = useGroupTools();

  if (access === undefined) return <p className="lede">Loading…</p>;
  const leads = access.isAdmin || access.groups.some((g) => g.role === "lead");

  return (
    <section>
      <span className="dash-role-tag">
        {access.isAdmin ? "Site admin" : "Group volunteer"}
      </span>
      <h2>Your groups</h2>
      <p className="lede" style={{ marginBottom: "1.5rem" }}>
        {access.isAdmin
          ? "You can post for every group, approve anyone, and email any list."
          : "Post events and announcements for the groups you help run."}
      </p>

      {access.groups.length ? (
        <div className="dash-grid">
          {access.groups.map(({ group, role }) => {
            const g = tools.bySlug.get(group);
            if (!g) return null;
            const waiting = pending?.find((p) => p.group === group)?.count ?? 0;
            return (
              <Link
                key={group}
                href={`/dashboard/groups/${group}`}
                className="dash-card dash-card-link dash-group-card"
                style={{ "--dest": g.color } as React.CSSProperties}
              >
                <span className="dash-role-tag">
                  {role === "lead" ? "Lead" : "Editor"}
                </span>
                {waiting ? (
                  <span className="dash-badge" style={{ float: "right" }}>
                    {waiting} event{waiting === 1 ? "" : "s"} to review
                  </span>
                ) : null}
                <h3>{g.full}</h3>
                <p>
                  {role === "lead"
                    ? "Events, announcements, asks, your page, the mailing list, and your team."
                    : "Events, announcements, asks, and your page's documents."}
                </p>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="dash-card" style={{ maxWidth: 480 }}>
          <h3>You&apos;re not on a group yet</h3>
          <p style={{ marginBottom: "1rem" }}>
            Ask to join one and its lead will add you.
          </p>
          <RequestGroup requested={requestedGroup} />
        </div>
      )}

      {access.isAdmin ? <UnsortedQueue /> : null}

      {leads ? (
        <div className="dash-section">
          <h3>Waiting for access</h3>
          <div className="dash-card">
            <AccessRequests isAdmin={access.isAdmin} />
          </div>
        </div>
      ) : null}

      {!access.isAdmin && access.groups.length ? (
        <div className="dash-section">
          <h3>Help another group</h3>
          <div className="dash-card" style={{ maxWidth: 480 }}>
            <RequestGroup
              requested={requestedGroup}
              exclude={access.groups.map((g) => g.group)}
            />
          </div>
        </div>
      ) : null}

      {access.isAdmin ? (
        <div className="dash-section">
          <h3>Site admin</h3>
          <div className="dash-grid">
            <Link href="/dashboard/groups" className="dash-card dash-card-link">
              <h3>Groups</h3>
              <p>Add a group, change colors and names, reorder, or archive.</p>
            </Link>
            <Link href="/dashboard/users" className="dash-card dash-card-link">
              <h3>Manage users</h3>
              <p>See everyone with an account and change their group roles.</p>
            </Link>
            <Link href="/dashboard/reports" className="dash-card dash-card-link">
              <h3>Reports</h3>
              <p>Mailing list sizes for every group.</p>
            </Link>
          </div>
        </div>
      ) : null}
    </section>
  );
}

export default function DashboardPage() {
  return (
    <DashboardShell>
      {(_role, user) => <Dashboard requestedGroup={user.requestedGroup} />}
    </DashboardShell>
  );
}
