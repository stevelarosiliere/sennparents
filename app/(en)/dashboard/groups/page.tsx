"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import DashboardShell from "@/components/staff/DashboardShell";
import GroupSettingsFields, {
  BLANK_SETTINGS,
  type GroupSettings,
} from "@/components/staff/GroupSettingsFields";
import { DICTS } from "@/lib/i18n/dict";
import { errorText } from "@/lib/errors";

function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/^senn\s+/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 30);
}

function AddGroup({ onDone }: { onDone: () => void }) {
  const create = useMutation(api.groups.create);
  const router = useRouter();
  const [settings, setSettings] = useState<GroupSettings>(BLANK_SETTINGS);
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [blurb, setBlurb] = useState("");
  const [who, setWho] = useState("");
  const [contacts, setContacts] = useState([{ role: "Chair", name: "", email: "" }]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const effectiveSlug = slugTouched ? slug : slugify(settings.full || settings.name);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const made = await create({
        slug: effectiveSlug,
        ...settings,
        infoNote: settings.infoNote || undefined,
        parent: settings.parent || undefined,
        blurb,
        who,
        sections: ["announcements", "events", "about", "efforts", "contact"],
        intros: {},
        contacts: contacts
          .filter((c) => c.role.trim() && c.name.trim())
          .map((c) => ({ ...c, email: c.email.trim() || undefined })),
      });
      router.push(`/dashboard/groups/${made}?tab=page`);
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };

  return (
    <form className="dash-card dash-form" onSubmit={save}>
      <h3 className="full">Add a group</h3>
      <p className="full" style={{ color: "var(--ink-60)", marginBottom: "0.5rem" }}>
        It shows up on the homepage, the footer, the join form, the calendar filters, and
        gets its own page as soon as you save. You can add sections, documents, and
        leads after.
      </p>
      <GroupSettingsFields value={settings} onChange={setSettings} />
      <label className="f full">
        <span className="lbl">One-line description</span>
        <textarea
          required
          rows={2}
          maxLength={400}
          value={blurb}
          onChange={(e) => setBlurb(e.target.value)}
          placeholder="Instruments, travel, and concert nights for every Senn musician."
        />
      </label>
      <label className="f full">
        <span className="lbl">Who it&apos;s for</span>
        <input
          required
          maxLength={300}
          value={who}
          onChange={(e) => setWho(e.target.value)}
          placeholder="Families of band, orchestra, and choir students."
        />
      </label>
      <div className="full">
        <span className="lbl">Contacts (shown on the page; emails stay private)</span>
        {contacts.map((c, i) => (
          <div className="contact-row" key={i}>
            <input
              aria-label="Role"
              placeholder="Chair"
              value={c.role}
              onChange={(e) =>
                setContacts(contacts.map((x, k) => (k === i ? { ...x, role: e.target.value } : x)))
              }
            />
            <input
              aria-label="Name"
              placeholder="Name"
              value={c.name}
              onChange={(e) =>
                setContacts(contacts.map((x, k) => (k === i ? { ...x, name: e.target.value } : x)))
              }
            />
            <input
              aria-label="Email (private)"
              type="email"
              placeholder="Email (private, optional)"
              value={c.email}
              onChange={(e) =>
                setContacts(contacts.map((x, k) => (k === i ? { ...x, email: e.target.value } : x)))
              }
            />
            <button
              type="button"
              className="dash-btn dash-btn-quiet"
              onClick={() => setContacts(contacts.filter((_, k) => k !== i))}
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          className="dash-btn dash-btn-quiet"
          onClick={() => setContacts([...contacts, { role: "", name: "", email: "" }])}
        >
          + Add contact
        </button>
      </div>
      <label className="f full">
        <span className="lbl">Web address</span>
        <span style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
          <code>sennparents.com/groups/</code>
          <input
            required
            value={effectiveSlug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value.toLowerCase());
            }}
            placeholder="music"
          />
        </span>
        <span style={{ color: "var(--ink-60)", fontSize: "0.85rem" }}>
          Lowercase letters, numbers, and dashes. This can&apos;t change later.
        </span>
      </label>
      {error ? <p className="form-error full">{error}</p> : null}
      <div className="dash-form-foot">
        <button className="dash-btn" type="submit" disabled={busy}>
          {busy ? "Adding…" : "Add group"}
        </button>
        <button className="dash-btn dash-btn-quiet" type="button" onClick={onDone}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function GroupsAdmin() {
  const groups = useQuery(api.groups.listAll);
  const move = useMutation(api.groups.move);
  const [adding, setAdding] = useState(false);

  if (adding) return <AddGroup onDone={() => setAdding(false)} />;

  return (
    <>
      <div className="dash-toolbar">
        <p>Homepage order. Open a group to edit its page, settings, and team.</p>
        <button className="dash-btn" onClick={() => setAdding(true)}>
          + Add a group
        </button>
      </div>
      <div className="dash-card dash-scroll">
        {groups === undefined ? (
          <p>Loading…</p>
        ) : (
          <table className="dash-table">
            <thead>
              <tr>
                <th>Group</th>
                <th>Section</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {groups.map((g, i) => (
                <tr key={g._id} style={g.archived ? { opacity: 0.55 } : undefined}>
                  <td>
                    <span className="dot" style={{ background: g.color, marginRight: "0.5rem" }}></span>
                    <strong>{g.full}</strong>
                    <br />
                    <span style={{ color: "var(--ink-60)" }}>/groups/{g.slug}</span>
                  </td>
                  <td>{DICTS.en.tiers[g.tier].name}</td>
                  <td>
                    {g.archived ? (
                      <span className="status-pill past">Archived</span>
                    ) : g.joinable ? (
                      <span className="status-pill">Open to join</span>
                    ) : (
                      <span className="status-pill draft">Info only</span>
                    )}
                  </td>
                  <td className="actions">
                    <button
                      className="dash-btn dash-btn-quiet"
                      aria-label={`Move ${g.name} up`}
                      disabled={i === 0}
                      onClick={() => void move({ slug: g.slug, dir: -1 })}
                    >
                      &uarr;
                    </button>
                    <button
                      className="dash-btn dash-btn-quiet"
                      aria-label={`Move ${g.name} down`}
                      disabled={i === groups.length - 1}
                      onClick={() => void move({ slug: g.slug, dir: 1 })}
                    >
                      &darr;
                    </button>
                    <Link className="dash-btn dash-btn-quiet" href={`/dashboard/groups/${g.slug}?tab=page`}>
                      Open
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}

export default function GroupsAdminPage() {
  return (
    <DashboardShell requireRole="admin" backHref="/dashboard">
      {() => (
        <section>
          <span className="dash-role-tag">Site admin</span>
          <h2>Groups</h2>
          <p className="lede" style={{ marginBottom: "1.5rem" }}>
            Add a group and it appears everywhere on the site. Archive one to hide it
            without losing its events or mailing list.
          </p>
          <GroupsAdmin />
        </section>
      )}
    </DashboardShell>
  );
}
