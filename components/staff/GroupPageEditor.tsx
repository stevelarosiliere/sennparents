"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Doc, Id } from "@/convex/_generated/dataModel";
import { DICTS } from "@/lib/i18n/dict";
import { LINK_SECTIONS, SECTION_KEYS, type SectionKey } from "@/convex/lib/groups";
import { errorText } from "@/lib/errors";
import SpanishEditor from "@/components/staff/SpanishEditor";
import GroupSettingsFields, { type GroupSettings } from "@/components/staff/GroupSettingsFields";

const LABEL = DICTS.en.sections;

const HINTS: Partial<Record<SectionKey, string>> = {
  announcements: "Your latest announcements.",
  events: "Your upcoming events, with calendar buttons.",
  about: "The description, who it's for, and your contacts.",
  efforts: "Your open asks from the Asks & donors tab.",
  contact: "A form that emails your leads.",
  minutes: "Links to meeting minutes. Use a heading for the school year.",
  bylaws: "Links to bylaws and amendments.",
  grants: "How to request support, and what you've funded.",
  subcommittees: "Committees with a one-line description each.",
  kyr: "Know Your Rights text and card links.",
  resources: "Documents and outside links.",
};

type Contact = { role: string; name: string; email?: string };

/* --- Site admin settings --- */

function SettingsCard({ g }: { g: Doc<"groups"> }) {
  const update = useMutation(api.groups.updateSettings);
  const setArchived = useMutation(api.groups.setArchived);
  const [value, setValue] = useState<GroupSettings>({
    name: g.name,
    full: g.full,
    tier: g.tier,
    color: g.color,
    joinable: g.joinable,
    infoNote: g.infoNote ?? "",
    parent: g.parent ?? "",
  });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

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
    <form
      className="dash-card dash-form"
      onSubmit={(e) => {
        e.preventDefault();
        void run(
          () =>
            update({
              slug: g.slug,
              ...value,
              infoNote: value.infoNote || undefined,
              parent: value.parent || undefined,
            }),
          "Saved. The site updates within a minute.",
        );
      }}
    >
      <h3 className="full">Site admin settings</h3>
      <p className="full" style={{ color: "var(--ink-60)", marginBottom: "0.5rem" }}>
        Web address: <code>/groups/{g.slug}</code> (can&apos;t be changed)
      </p>
      <GroupSettingsFields value={value} onChange={setValue} slug={g.slug} />
      {msg ? <p className={`full ${msg.ok ? "form-ok" : "form-error"}`}>{msg.text}</p> : null}
      <div className="dash-form-foot">
        <button className="dash-btn" type="submit" disabled={busy}>
          Save settings
        </button>
        <button
          type="button"
          className="dash-btn dash-btn-quiet"
          disabled={busy}
          onClick={() =>
            void run(
              () => setArchived({ slug: g.slug, archived: !g.archived }),
              g.archived ? "Back on the site." : "Archived. It's hidden everywhere on the site.",
            )
          }
        >
          {g.archived ? "Unarchive" : "Archive this group"}
        </button>
      </div>
    </form>
  );
}

/* --- Description, sections, contacts (leads) --- */

function DetailsForm({ g }: { g: Doc<"groups"> }) {
  const update = useMutation(api.groups.updateDetails);
  const [blurb, setBlurb] = useState(g.blurb);
  const [who, setWho] = useState(g.who);
  const [order, setOrder] = useState<SectionKey[]>([
    ...g.sections,
    ...SECTION_KEYS.filter((k) => !g.sections.includes(k)),
  ]);
  const [on, setOn] = useState<SectionKey[]>(g.sections);
  const [intros, setIntros] = useState<Record<string, string>>(g.intros ?? {});
  const [contacts, setContacts] = useState<Contact[]>(g.contacts);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const move = (i: number, dir: number) => {
    const j = i + dir;
    if (j < 0 || j >= order.length) return;
    const next = [...order];
    [next[i], next[j]] = [next[j], next[i]];
    setOrder(next);
  };
  const setContact = (i: number, patch: Partial<Contact>) =>
    setContacts(contacts.map((c, k) => (k === i ? { ...c, ...patch } : c)));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      await update({
        slug: g.slug,
        blurb,
        who,
        sections: order.filter((k) => on.includes(k)),
        intros,
        contacts: contacts.map((c) => ({ ...c, email: c.email?.trim() || undefined })),
      });
      setMsg({ ok: true, text: "Saved. The page updates within a minute." });
    } catch (err) {
      setMsg({ ok: false, text: errorText(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="dash-card dash-form" onSubmit={save}>
      <h3 className="full">About the group</h3>
      <label className="f full">
        <span className="lbl">One-line description (homepage card and page header)</span>
        <textarea required rows={2} maxLength={400} value={blurb} onChange={(e) => setBlurb(e.target.value)} />
      </label>
      <label className="f full">
        <span className="lbl">Who it&apos;s for</span>
        <input required maxLength={300} value={who} onChange={(e) => setWho(e.target.value)} />
      </label>

      <div className="full">
        <h3 style={{ margin: "1rem 0 0.25rem" }}>Contacts</h3>
        <p style={{ color: "var(--ink-60)", marginBottom: "0.75rem" }}>
          Names and roles show under &ldquo;Who&apos;s leading&rdquo;. Emails stay private:
          they get copies of contact form messages but never appear on the site.
        </p>
        {contacts.map((c, i) => (
          <div className="contact-row" key={i}>
            <input aria-label="Role" placeholder="Chair" value={c.role} onChange={(e) => setContact(i, { role: e.target.value })} />
            <input aria-label="Name" placeholder="Name" value={c.name} onChange={(e) => setContact(i, { name: e.target.value })} />
            <input
              aria-label="Email (private)"
              type="email"
              placeholder="Email (private, optional)"
              value={c.email ?? ""}
              onChange={(e) => setContact(i, { email: e.target.value })}
            />
            <button
              type="button"
              className="dash-btn dash-btn-quiet"
              aria-label={`Remove ${c.role || "contact"}`}
              onClick={() => setContacts(contacts.filter((_, k) => k !== i))}
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          className="dash-btn dash-btn-quiet"
          onClick={() => setContacts([...contacts, { role: "", name: "" }])}
        >
          + Add contact
        </button>
      </div>

      <div className="full">
        <h3 style={{ margin: "1.25rem 0 0.25rem" }}>Page sections</h3>
        <p style={{ color: "var(--ink-60)", marginBottom: "0.75rem" }}>
          Turn sections on and put them in order. Link sections stay hidden on the page until
          they have an intro or a link.
        </p>
        <ul className="section-list">
          {order.map((k, i) => (
            <li key={k} className={on.includes(k) ? "" : "off"}>
              <label className="check-line">
                <input
                  type="checkbox"
                  checked={on.includes(k)}
                  onChange={() =>
                    setOn(on.includes(k) ? on.filter((x) => x !== k) : [...on, k])
                  }
                />
                <strong>{LABEL[k]}</strong>
                <span style={{ color: "var(--ink-60)" }}> &middot; {HINTS[k]}</span>
              </label>
              <span className="section-move">
                <button type="button" aria-label={`Move ${LABEL[k]} up`} onClick={() => move(i, -1)}>
                  &uarr;
                </button>
                <button type="button" aria-label={`Move ${LABEL[k]} down`} onClick={() => move(i, 1)}>
                  &darr;
                </button>
              </span>
              {on.includes(k) && LINK_SECTIONS.includes(k) ? (
                <textarea
                  rows={2}
                  aria-label={`${LABEL[k]} intro`}
                  placeholder="Intro paragraph (optional)"
                  value={intros[k] ?? ""}
                  onChange={(e) => setIntros({ ...intros, [k]: e.target.value })}
                />
              ) : null}
            </li>
          ))}
        </ul>
      </div>

      {msg ? <p className={`full ${msg.ok ? "form-ok" : "form-error"}`}>{msg.text}</p> : null}
      <div className="dash-form-foot">
        <button className="dash-btn" type="submit" disabled={busy}>
          {busy ? "Saving…" : "Save page"}
        </button>
      </div>
    </form>
  );
}

/* --- Links for minutes, bylaws, etc. (editors) --- */

function LinkForm({
  group,
  section,
  editing,
  onDone,
}: {
  group: string;
  section: SectionKey;
  editing: Doc<"groupLinks"> | null;
  onDone: () => void;
}) {
  const create = useMutation(api.groupLinks.create);
  const update = useMutation(api.groupLinks.update);
  const [label, setLabel] = useState(editing?.label ?? "");
  const [url, setUrl] = useState(editing?.url ?? "");
  const [note, setNote] = useState(editing?.note ?? "");
  const [heading, setHeading] = useState(editing?.heading ?? "");
  const [error, setError] = useState("");

  return (
    <form
      className="link-form"
      onSubmit={async (e) => {
        e.preventDefault();
        setError("");
        const f = {
          label,
          url: url || undefined,
          note: note || undefined,
          heading: heading || undefined,
        };
        try {
          if (editing) await update({ id: editing._id, ...f });
          else await create({ group, section, ...f });
          onDone();
        } catch (err) {
          setError(errorText(err));
        }
      }}
    >
      <input required aria-label="Title" placeholder="Title" value={label} onChange={(e) => setLabel(e.target.value)} />
      <input aria-label="Link" placeholder="https://… (optional)" value={url} onChange={(e) => setUrl(e.target.value)} />
      <input aria-label="Note" placeholder="Note, e.g. PDF or $3,200 (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
      {section === "minutes" ? (
        <input aria-label="Heading" placeholder="School year, e.g. 2026-2027" value={heading} onChange={(e) => setHeading(e.target.value)} />
      ) : null}
      <button className="dash-btn" type="submit">
        {editing ? "Save" : "Add"}
      </button>
      <button className="dash-btn dash-btn-quiet" type="button" onClick={onDone}>
        Cancel
      </button>
      {error ? <p className="form-error">{error}</p> : null}
    </form>
  );
}

function LinksManager({ g }: { g: Doc<"groups"> }) {
  const links = useQuery(api.groupLinks.listForGroup, { group: g.slug });
  const remove = useMutation(api.groupLinks.remove);
  const move = useMutation(api.groupLinks.move);
  const [editing, setEditing] = useState<{ section: SectionKey; id: Id<"groupLinks"> | null } | null>(null);
  const [spanishFor, setSpanishFor] = useState<Id<"groupLinks"> | null>(null);
  const sections = g.sections.filter((k) => LINK_SECTIONS.includes(k));

  if (sections.length === 0) return null;

  return (
    <div className="dash-section">
      <h3>Documents and links</h3>
      {sections.map((section) => {
        const rows = (links ?? []).filter((l) => l.section === section);
        return (
          <div className="dash-card" key={section} style={{ marginBottom: "1rem" }}>
            <h4 style={{ marginBottom: "0.6rem" }}>{LABEL[section]}</h4>
            {rows.length === 0 ? <p style={{ color: "var(--ink-60)" }}>No links yet.</p> : null}
            <ul className="link-rows">
              {rows.map((l, i) =>
                editing?.id === l._id ? (
                  <li key={l._id}>
                    <LinkForm group={g.slug} section={section} editing={l} onDone={() => setEditing(null)} />
                  </li>
                ) : (
                  <li key={l._id}>
                    <span>
                      {l.heading ? <em>{l.heading}: </em> : null}
                      {l.url ? (
                        <a href={l.url} target="_blank" rel="noopener">
                          {l.label}
                        </a>
                      ) : (
                        <strong>{l.label}</strong>
                      )}
                      {l.note ? <span style={{ color: "var(--ink-60)" }}> &middot; {l.note}</span> : null}
                    </span>
                    <span className="actions">
                      <button className="dash-btn dash-btn-quiet" aria-label="Move up" disabled={i === 0} onClick={() => void move({ id: l._id, dir: -1 })}>
                        &uarr;
                      </button>
                      <button className="dash-btn dash-btn-quiet" aria-label="Move down" disabled={i === rows.length - 1} onClick={() => void move({ id: l._id, dir: 1 })}>
                        &darr;
                      </button>
                      <button className="dash-btn dash-btn-quiet" onClick={() => setEditing({ section, id: l._id })}>
                        Edit
                      </button>
                      <button className="dash-btn dash-btn-quiet" onClick={() => setSpanishFor(spanishFor === l._id ? null : l._id)}>
                        Spanish
                      </button>
                      <button className="dash-btn dash-btn-quiet" onClick={() => void remove({ id: l._id })}>
                        Delete
                      </button>
                    </span>
                    {spanishFor === l._id ? <SpanishEditor table="groupLinks" id={l._id} /> : null}
                  </li>
                ),
              )}
            </ul>
            {editing?.section === section && editing.id === null ? (
              <LinkForm group={g.slug} section={section} editing={null} onDone={() => setEditing(null)} />
            ) : (
              <button className="dash-btn dash-btn-quiet" onClick={() => setEditing({ section, id: null })}>
                + Add link
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** The "Group page" tab: what the public group page says. */
export default function GroupPageEditor({
  slug,
  isLead,
  isAdmin,
}: {
  slug: string;
  isLead: boolean;
  isAdmin: boolean;
}) {
  const g = useQuery(api.groups.get, { slug });
  if (g === undefined) return <p>Loading…</p>;
  if (g === null) return <p>This group doesn&apos;t exist.</p>;

  return (
    <>
      <div className="dash-toolbar">
        <p>
          What your public page says.{" "}
          <Link href={`/groups/${slug}`} target="_blank">
            Open it
          </Link>{" "}
          &middot;{" "}
          <Link href={`/es/groups/${slug}`} target="_blank">
            Spanish version
          </Link>
        </p>
      </div>
      {isAdmin ? <SettingsCard key={`${g._id}-s`} g={g} /> : null}
      {isLead ? (
        <>
          <div style={{ height: "1rem" }} />
          <DetailsForm key={g._id} g={g} />
          <SpanishEditor table="groups" id={g._id} />
        </>
      ) : (
        <p className="dash-card" style={{ color: "var(--ink-60)" }}>
          Group leads edit the description, contacts, and sections. You can manage the
          documents and links below.
        </p>
      )}
      <LinksManager g={g} />
    </>
  );
}
