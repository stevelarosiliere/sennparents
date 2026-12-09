"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Doc, Id } from "@/convex/_generated/dataModel";
import { fmtDate } from "@/lib/i18n/format";
import { chicagoToday } from "@/lib/time";
import { errorText } from "@/lib/errors";
import SpanishEditor from "@/components/staff/SpanishEditor";

/* "Where you're needed right now" asks and donor-wall thank-yous for one
   group. Editors and leads both manage these. */

function schoolYear() {
  const [y, m] = chicagoToday().split("-").map(Number);
  const start = m >= 7 ? y : y - 1;
  return `${start}-${String(start + 1).slice(2)}`;
}

function AskForm({
  group,
  editing,
  onDone,
}: {
  group: string;
  editing: Doc<"asks"> | null;
  onDone: () => void;
}) {
  const create = useMutation(api.asks.create);
  const update = useMutation(api.asks.update);
  const [title, setTitle] = useState(editing?.title ?? "");
  const [ask, setAsk] = useState(editing?.ask ?? "");
  const [deadline, setDeadline] = useState(editing?.deadline ?? "");
  const [cta, setCta] = useState(editing?.cta ?? "Sign up");
  const [url, setUrl] = useState(editing?.url ?? "");
  const [open, setOpen] = useState(editing?.open ?? true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const fields = {
      title,
      ask,
      deadline: deadline || undefined,
      cta,
      url: url.trim() || undefined,
      open,
    };
    try {
      if (editing) await update({ id: editing._id, ...fields });
      else await create({ group, ...fields });
      onDone();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="dash-card dash-form" onSubmit={save}>
      <h3 className="full" style={{ marginBottom: "1rem" }}>
        {editing ? "Edit ask" : "New ask"}
      </h3>
      <label className="f full">
        <span className="lbl">Title</span>
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Concession stand shifts"
        />
      </label>
      <label className="f full">
        <span className="lbl">What you need</span>
        <textarea
          required
          rows={2}
          value={ask}
          onChange={(e) => setAsk(e.target.value)}
          placeholder="Two hour shifts at home games. Proceeds fund uniforms."
        />
      </label>
      <label className="f">
        <span className="lbl">Deadline (blank means ongoing)</span>
        <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
      </label>
      <label className="f">
        <span className="lbl">Button label</span>
        <input value={cta} onChange={(e) => setCta(e.target.value)} placeholder="Sign up" />
      </label>
      <label className="f full">
        <span className="lbl">Button link (sign-up form, donation page, or mailto:)</span>
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://… (blank sends people to your contact form)"
        />
      </label>
      <label className="check-line">
        <input type="checkbox" checked={open} onChange={(e) => setOpen(e.target.checked)} />
        Show on the site
      </label>
      {error ? <p className="form-error full">{error}</p> : null}
      <div className="dash-form-foot">
        <button className="dash-btn" type="submit" disabled={busy}>
          {busy ? "Saving…" : editing ? "Save changes" : "Post ask"}
        </button>
        <button className="dash-btn dash-btn-quiet" type="button" onClick={onDone}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function DonorForm({
  group,
  editing,
  onDone,
}: {
  group: string;
  editing: Doc<"donors"> | null;
  onDone: () => void;
}) {
  const create = useMutation(api.donors.create);
  const update = useMutation(api.donors.update);
  const [name, setName] = useState(editing?.name ?? "");
  const [gave, setGave] = useState(editing?.gave ?? "");
  const [year, setYear] = useState(editing?.schoolYear ?? schoolYear());
  const [visible, setVisible] = useState(editing?.visible ?? true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const fields = { name, gave, schoolYear: year, visible };
    try {
      if (editing) await update({ id: editing._id, ...fields });
      else await create({ group, ...fields });
      onDone();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="dash-card dash-form" onSubmit={save}>
      <h3 className="full" style={{ marginBottom: "1rem" }}>
        {editing ? "Edit thank-you" : "Thank a donor"}
      </h3>
      <label className="f">
        <span className="lbl">Who</span>
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Lobos Pizza"
        />
      </label>
      <label className="f">
        <span className="lbl">School year</span>
        <input value={year} onChange={(e) => setYear(e.target.value)} placeholder="2026-27" />
      </label>
      <label className="f full">
        <span className="lbl">What they gave</span>
        <input
          required
          value={gave}
          onChange={(e) => setGave(e.target.value)}
          placeholder="30 pizzas for the volunteer day"
        />
      </label>
      <label className="check-line">
        <input
          type="checkbox"
          checked={visible}
          onChange={(e) => setVisible(e.target.checked)}
        />
        Show on the donor wall
      </label>
      {error ? <p className="form-error full">{error}</p> : null}
      <div className="dash-form-foot">
        <button className="dash-btn" type="submit" disabled={busy}>
          {busy ? "Saving…" : editing ? "Save changes" : "Add to the wall"}
        </button>
        <button className="dash-btn dash-btn-quiet" type="button" onClick={onDone}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function DeleteButton({ onConfirm }: { onConfirm: () => void }) {
  const [sure, setSure] = useState(false);
  return sure ? (
    <button
      className="dash-btn dash-btn-danger"
      onClick={() => {
        setSure(false);
        onConfirm();
      }}
    >
      Confirm delete
    </button>
  ) : (
    <button className="dash-btn dash-btn-quiet" onClick={() => setSure(true)}>
      Delete
    </button>
  );
}

export default function GroupAsks({ group }: { group: string }) {
  const asks = useQuery(api.asks.listForGroup, { group });
  const donors = useQuery(api.donors.listForGroup, { group });
  const removeAsk = useMutation(api.asks.remove);
  const removeDonor = useMutation(api.donors.remove);
  const [mode, setMode] = useState<
    | { kind: "list" }
    | { kind: "ask"; id: Id<"asks"> | null }
    | { kind: "donor"; id: Id<"donors"> | null }
  >({ kind: "list" });
  const today = chicagoToday();
  const back = () => setMode({ kind: "list" });

  if (mode.kind === "ask") {
    const editing = mode.id ? (asks?.find((a) => a._id === mode.id) ?? null) : null;
    return (
      <>
        <AskForm key={mode.id ?? "new"} group={group} editing={editing} onDone={back} />
        {editing ? <SpanishEditor table="asks" id={editing._id} /> : null}
      </>
    );
  }
  if (mode.kind === "donor") {
    const editing = mode.id ? (donors?.find((d) => d._id === mode.id) ?? null) : null;
    return (
      <>
        <DonorForm key={mode.id ?? "new"} group={group} editing={editing} onDone={back} />
        {editing ? <SpanishEditor table="donors" id={editing._id} /> : null}
      </>
    );
  }

  return (
    <>
      <div className="dash-toolbar">
        <p>
          Open asks show under &ldquo;Where you&apos;re needed right now&rdquo; on the
          homepage and on your group page. Ones with a deadline drop off the day after.
        </p>
        <button className="dash-btn" onClick={() => setMode({ kind: "ask", id: null })}>
          + New ask
        </button>
      </div>
      <div className="dash-card dash-scroll">
        {asks === undefined ? (
          <p>Loading…</p>
        ) : asks.length === 0 ? (
          <p>No asks yet.</p>
        ) : (
          <table className="dash-table">
            <thead>
              <tr>
                <th>Ask</th>
                <th>Deadline</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {asks.map((a) => (
                <tr key={a._id}>
                  <td>
                    <strong>{a.title}</strong>
                    <br />
                    <span style={{ color: "var(--ink-60)" }}>{a.ask}</span>
                  </td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    {a.deadline ? fmtDate(a.deadline) : "Ongoing"}
                  </td>
                  <td>
                    {!a.open ? (
                      <span className="status-pill draft">Hidden</span>
                    ) : a.deadline && a.deadline < today ? (
                      <span className="status-pill past">Past</span>
                    ) : (
                      <span className="status-pill">Live</span>
                    )}
                  </td>
                  <td className="actions">
                    <button
                      className="dash-btn dash-btn-quiet"
                      onClick={() => setMode({ kind: "ask", id: a._id })}
                    >
                      Edit
                    </button>
                    <DeleteButton onConfirm={() => void removeAsk({ id: a._id })} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="dash-section">
        <div className="dash-toolbar">
          <p>
            Thank-yous show on the homepage donor wall, &ldquo;Who showed up for
            Senn&rdquo;, in your group&apos;s color.
          </p>
          <button className="dash-btn" onClick={() => setMode({ kind: "donor", id: null })}>
            + Thank a donor
          </button>
        </div>
        <div className="dash-card dash-scroll">
          {donors === undefined ? (
            <p>Loading…</p>
          ) : donors.length === 0 ? (
            <p>No donors listed yet.</p>
          ) : (
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Donor</th>
                  <th>Year</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {donors.map((d) => (
                  <tr key={d._id}>
                    <td>
                      <strong>{d.name}</strong>
                      <br />
                      <span style={{ color: "var(--ink-60)" }}>{d.gave}</span>
                    </td>
                    <td>{d.schoolYear}</td>
                    <td>
                      <span className={d.visible ? "status-pill" : "status-pill draft"}>
                        {d.visible ? "Live" : "Hidden"}
                      </span>
                    </td>
                    <td className="actions">
                      <button
                        className="dash-btn dash-btn-quiet"
                        onClick={() => setMode({ kind: "donor", id: d._id })}
                      >
                        Edit
                      </button>
                      <DeleteButton onConfirm={() => void removeDonor({ id: d._id })} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}
