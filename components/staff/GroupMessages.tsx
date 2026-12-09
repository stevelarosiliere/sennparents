"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

/** Messages from the group page's contact form. Leads and admins. */
export default function GroupMessages({ group }: { group: string }) {
  const rows = useQuery(api.contact.listForGroup, { group });
  const setHandled = useMutation(api.contact.setHandled);

  return (
    <>
      <div className="dash-toolbar">
        <p>
          Parents write in from the contact form on your page. Each message is also
          emailed to your leads. Reply from your own email.
        </p>
      </div>
      {rows === undefined ? (
        <p>Loading…</p>
      ) : rows.length === 0 ? (
        <div className="dash-card">
          <p>No messages yet.</p>
        </div>
      ) : (
        rows.map((m) => (
          <div
            key={m._id}
            className="dash-card"
            style={{ marginBottom: "0.75rem", opacity: m.handled ? 0.6 : 1 }}
          >
            <p style={{ marginBottom: "0.4rem" }}>
              <strong>{m.name}</strong> &middot;{" "}
              <a href={`mailto:${m.email}`}>{m.email}</a> &middot;{" "}
              <span style={{ color: "var(--ink-60)" }}>
                {new Date(m._creationTime).toLocaleString("en-US", {
                  timeZone: "America/Chicago",
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </span>
            </p>
            <p style={{ whiteSpace: "pre-wrap" }}>{m.message}</p>
            <button
              className="dash-btn dash-btn-quiet"
              style={{ marginTop: "0.6rem" }}
              onClick={() => void setHandled({ id: m._id, handled: !m.handled })}
            >
              {m.handled ? "Mark as not handled" : "Mark as handled"}
            </button>
          </div>
        ))
      )}
    </>
  );
}
