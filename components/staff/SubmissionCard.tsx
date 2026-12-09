"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Doc } from "@/convex/_generated/dataModel";
import { useGroups } from "@/components/GroupsProvider";
import { DICTS } from "@/lib/i18n/dict";
import { fmtDate } from "@/lib/i18n/format";
import { errorText } from "@/lib/errors";

/**
 * One parent-submitted event waiting for review. Leads approve or turn it
 * down. For "Not sure" submissions (`needsGroup`), the admin picks the
 * group as part of approving.
 */
export default function SubmissionCard({
  e,
  canReview,
  onEdit,
  needsGroup = false,
}: {
  e: Doc<"events">;
  canReview: boolean;
  onEdit?: () => void;
  needsGroup?: boolean;
}) {
  const approve = useMutation(api.events.approve);
  const reject = useMutation(api.events.reject);
  const groups = useGroups() ?? [];
  const [group, setGroup] = useState("");
  const [rejecting, setRejecting] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const who = e.submitter;

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  const where =
    e.place.kind === "offsite"
      ? `${e.place.name}, ${e.place.address ?? ""}`
      : e.place.kind === "virtual"
        ? `Online: ${e.place.virtual ?? ""}`
        : [e.place.name, e.place.room].filter(Boolean).join(", ");

  return (
    <div className="dash-card submission">
      <div className="submission-head">
        <div>
          <h4>{e.title}</h4>
          <p>
            {fmtDate(e.date)} &middot; {e.time}
            {e.ends ? ` to ${e.ends}` : ""} &middot; {where}
          </p>
          {e.tags.length ? (
            <p style={{ color: "var(--ink-60)" }}>
              {e.tags.map((t) => DICTS.en.tags[t] ?? t).join(", ")}
            </p>
          ) : null}
        </div>
        <span className="status-pill waiting">Waiting</span>
      </div>
      <p className="submission-body">{e.body}</p>
      {who ? (
        <p className="submission-who">
          Sent by <strong>{who.name}</strong> &middot;{" "}
          <a href={`mailto:${who.email}`}>{who.email}</a>
          {who.phone ? ` · ${who.phone}` : ""}
          {who.lang === "es" ? " · wrote in Spanish (English is machine translated)" : ""}
          {who.note ? (
            <>
              <br />
              Note: {who.note}
            </>
          ) : null}
        </p>
      ) : null}

      {error ? <p className="form-error">{error}</p> : null}

      {canReview ? (
        rejecting ? (
          <div className="submission-actions">
            <label className="f" style={{ flex: 1, minWidth: 240 }}>
              <span className="lbl">Note to {who?.name ?? "the parent"} (optional)</span>
              <input
                value={note}
                onChange={(ev) => setNote(ev.target.value)}
                placeholder="We already have a bake sale that week."
              />
            </label>
            <button
              className="dash-btn dash-btn-danger"
              disabled={busy}
              onClick={() => void run(() => reject({ id: e._id, note }))}
            >
              Turn down and email them
            </button>
            <button
              className="dash-btn dash-btn-quiet"
              onClick={() => setRejecting(false)}
            >
              Cancel
            </button>
          </div>
        ) : (
          <div className="submission-actions">
            {needsGroup ? (
              <select
                aria-label="Group"
                value={group}
                onChange={(ev) => setGroup(ev.target.value)}
              >
                <option value="">Which group?</option>
                {groups.map((g) => (
                  <option key={g.slug} value={g.slug}>
                    {g.full}
                  </option>
                ))}
              </select>
            ) : null}
            <button
              className="dash-btn"
              disabled={busy || (needsGroup && !group)}
              onClick={() =>
                void run(() =>
                  approve({ id: e._id, group: needsGroup ? group : undefined }),
                )
              }
            >
              Approve
            </button>
            {onEdit ? (
              <button className="dash-btn dash-btn-quiet" onClick={onEdit}>
                Edit first
              </button>
            ) : null}
            <button
              className="dash-btn dash-btn-quiet"
              onClick={() => setRejecting(true)}
            >
              Turn down
            </button>
          </div>
        )
      ) : onEdit ? (
        <div className="submission-actions">
          <button className="dash-btn dash-btn-quiet" onClick={onEdit}>
            Edit
          </button>
        </div>
      ) : null}
    </div>
  );
}
