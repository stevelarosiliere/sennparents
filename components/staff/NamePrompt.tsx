"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Doc } from "@/convex/_generated/dataModel";
import { errorText } from "@/lib/errors";

/**
 * Asks for a first name (and optional last name) before the dashboard
 * loads. Other volunteers see "First L." instead of this person's email.
 */
export default function NamePrompt({ user }: { user: Doc<"users"> }) {
  const setName = useMutation(api.users.setName);
  // Clerk's full name, when there is one, is a decent starting guess
  const [guessFirst, ...rest] = (user.name ?? "").trim().split(/\s+/);
  const [firstName, setFirstName] = useState(guessFirst ?? "");
  const [lastName, setLastName] = useState(rest.join(" "));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await setName({
        firstName,
        lastName: lastName.trim() || undefined,
      });
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  }

  return (
    <div className="auth-card">
      <form onSubmit={submit}>
        <h1>What&apos;s your name?</h1>
        <p className="auth-sub">
          Other volunteers see your first name and last initial instead of your
          email.
        </p>
        <div className="f-row">
          <label className="f">
            <span className="lbl">First name</span>
            <input
              autoComplete="given-name"
              required
              maxLength={60}
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
          </label>
          <label className="f">
            <span className="lbl">Last name (optional)</span>
            <input
              autoComplete="family-name"
              maxLength={60}
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </label>
        </div>
        {error ? <p className="form-error">{error}</p> : null}
        <button className="btn btn-green auth-submit" disabled={busy}>
          {busy ? "Saving…" : "Save"}
        </button>
      </form>
    </div>
  );
}
