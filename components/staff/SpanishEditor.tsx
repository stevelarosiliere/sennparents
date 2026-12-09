"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { errorText } from "@/lib/errors";

type Table = "groups" | "groupLinks" | "events" | "announcements" | "asks" | "donors";

const LABELS: Record<string, string> = {
  title: "Title",
  body: "Details",
  place: "Place",
  room: "Room",
  name: "Short name",
  full: "Full name",
  blurb: "Description",
  who: "Who it's for",
  infoNote: "Why parents can't join",
  label: "Title",
  note: "Note",
  heading: "Heading",
  ask: "What's needed",
  cta: "Button",
  gave: "What they gave",
};

function label(key: string) {
  if (LABELS[key]) return LABELS[key];
  const [kind, rest] = key.split(".");
  if (kind === "intro") return `Intro: ${rest}`;
  if (kind === "contact") return `Contact ${Number(rest) + 1} role`;
  if (kind === "slot") return `Slot ${Number(rest) + 1}`;
  return key;
}

/**
 * The Spanish version of one row, under a disclosure. Shows the machine
 * translation and lets anyone who can edit the row correct it. Corrected
 * Spanish is kept until someone asks for a fresh machine translation.
 */
export default function SpanishEditor({ table, id }: { table: Table; id: string }) {
  const row = useQuery(api.translate.forRow, { table, id });
  const save = useMutation(api.translate.setSpanish);
  const retranslate = useMutation(api.translate.retranslate);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const esKey = row ? JSON.stringify(row.es) : "";

  useEffect(() => {
    if (row) setDraft(row.es);
    // Reset the draft only when the stored Spanish changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [esKey]);

  if (row === undefined) return null;
  const keys = Object.keys(row.source);
  if (keys.length === 0) return null;
  const missing = keys.filter((k) => !row.es[k]).length;

  const run = async (fn: () => Promise<unknown>, ok: string) => {
    setBusy(true);
    setMsg(null);
    try {
      await fn();
      setMsg({ ok: true, text: ok });
    } catch (err) {
      setMsg({ ok: false, text: errorText(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <details className="dash-card spanish-editor">
      <summary>
        <strong>Spanish version</strong>{" "}
        <span className="status-pill draft" style={{ marginLeft: "0.4rem" }}>
          {row.manual
            ? "Corrected by hand"
            : missing === keys.length
              ? row.auto
                ? "Translating…"
                : "Not translated"
              : "Machine translated"}
        </span>
      </summary>
      {!row.auto && !row.manual ? (
        <p style={{ color: "var(--ink-60)", margin: "0.75rem 0" }}>
          Automatic translation isn&apos;t switched on yet, so the Spanish site shows the
          English for this. You can type the Spanish here.
        </p>
      ) : (
        <p style={{ color: "var(--ink-60)", margin: "0.75rem 0" }}>
          {row.manual
            ? "Someone corrected this Spanish, so edits to the English won't change it. Re-translate to start over."
            : "This updates on its own whenever the English changes. Fix anything that reads wrong and save."}
        </p>
      )}
      <form
        className="dash-form"
        onSubmit={(e) => {
          e.preventDefault();
          void run(() => save({ table, id, es: draft }), "Spanish saved.");
        }}
      >
        {keys.map((k) => {
          const long = row.source[k].length > 80;
          return (
            <label className="f full" key={k}>
              <span className="lbl">{label(k)}</span>
              <span className="spanish-source">{row.source[k]}</span>
              {long ? (
                <textarea
                  rows={3}
                  lang="es"
                  value={draft[k] ?? ""}
                  onChange={(e) => setDraft({ ...draft, [k]: e.target.value })}
                />
              ) : (
                <input
                  lang="es"
                  value={draft[k] ?? ""}
                  onChange={(e) => setDraft({ ...draft, [k]: e.target.value })}
                />
              )}
            </label>
          );
        })}
        {msg ? <p className={`full ${msg.ok ? "form-ok" : "form-error"}`}>{msg.text}</p> : null}
        <div className="dash-form-foot">
          <button className="dash-btn" type="submit" disabled={busy}>
            Save Spanish
          </button>
          {row.manual && row.auto ? (
            <button
              type="button"
              className="dash-btn dash-btn-quiet"
              disabled={busy}
              onClick={() =>
                void run(() => retranslate({ table, id }), "Re-translating. Give it a few seconds.")
              }
            >
              Re-translate automatically
            </button>
          ) : null}
        </div>
      </form>
    </details>
  );
}
