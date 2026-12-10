"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth, useSignUp } from "@clerk/nextjs";
import { errorCode, errorText } from "./authError";
import { navigateTo } from "./finish";

// "code" and "link" are the two ways Clerk can confirm the email. The Clerk
// instance decides which are allowed; we prefer a code when it's on.
type Step = "details" | "code" | "link";

export default function SignUpForm() {
  const router = useRouter();
  const { isSignedIn } = useAuth();
  const { signUp, fetchStatus } = useSignUp();
  const [step, setStep] = useState<Step>("details");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<React.ReactNode>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const busy = fetchStatus === "fetching";
  const polling = useRef(false);

  useEffect(() => {
    if (isSignedIn) router.replace("/dashboard");
  }, [isSignedIn, router]);

  async function finish() {
    if (signUp.status !== "complete") {
      const missing = signUp.missingFields.join(", ");
      setError(
        `Clerk still needs: ${missing || "another step"}. Contact the Senn Parents team.`,
      );
      return;
    }
    const done = await signUp.finalize({
      navigate: navigateTo(router, "/dashboard"),
    });
    if (done.error) setError(errorText(done.error));
  }

  async function send(how: "code" | "link") {
    const { error } =
      how === "code"
        ? await signUp.verifications.sendEmailCode()
        : await signUp.verifications.sendEmailLink({
            verificationUrl: `${window.location.origin}/signup/verify`,
          });
    if (error) {
      setError(errorText(error));
      return false;
    }
    return true;
  }

  // Polls Clerk until the link is clicked, in this browser or on another
  // device, then signs this tab in.
  async function waitForClick() {
    if (polling.current) return;
    polling.current = true;
    const { error } = await signUp.verifications
      .waitForEmailLinkVerification()
      .finally(() => {
        polling.current = false;
      });
    if (error) {
      setError(errorText(error));
      return;
    }
    const result = signUp.verifications.emailLinkVerification;
    if (result?.status === "expired") {
      setError("That link expired. Send a new one below.");
      return;
    }
    if (result?.status !== "verified") {
      setError("We couldn't confirm your email. Send a new link below.");
      return;
    }
    await finish();
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const { error } = await signUp.create({
      emailAddress: email.trim(),
      firstName: firstName.trim(),
      lastName: lastName.trim() || undefined,
    });
    if (error) {
      if (errorCode(error) === "form_identifier_exists") {
        setError(
          <>
            That email already has an account.{" "}
            <Link href="/login">Sign in instead.</Link>
          </>,
        );
      } else {
        setError(errorText(error));
      }
      return;
    }
    const strategies = signUp.verifications.emailAddress.supportedStrategies;
    const how = strategies.includes("email_code") ? "code" : "link";
    if (!(await send(how))) return;
    setStep(how);
    if (how === "link") void waitForClick();
  }

  async function verifyCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const { error } = await signUp.verifications.verifyEmailCode({
      code: code.trim(),
    });
    if (error) {
      setError(errorText(error));
      return;
    }
    await finish();
  }

  async function resend() {
    if (step === "details") return;
    setError(null);
    setNotice(null);
    if (await send(step)) {
      setNotice(step === "code" ? "We sent a new code." : "We sent a new link.");
      if (step === "link") void waitForClick();
    }
  }

  function startOver() {
    void signUp.reset();
    setStep("details");
    setCode("");
    setError(null);
    setNotice(null);
  }

  const footer = (
    <p className="auth-alt">
      <button type="button" className="auth-link" onClick={() => void resend()} disabled={busy}>
        {step === "code" ? "Send a new code" : "Send a new link"}
      </button>
      {" · "}
      <button type="button" className="auth-link" onClick={startOver}>
        Use a different email
      </button>
    </p>
  );

  if (step === "link") {
    return (
      <div className="auth-card">
        <h1>Check your email</h1>
        <p className="auth-sub">
          We sent a link to <strong>{email.trim()}</strong>. Open it on any
          device and this page signs you in on its own.
        </p>
        <p className="auth-waiting" aria-live="polite">
          Waiting for you to click the link…
        </p>
        {notice ? <p className="form-ok">{notice}</p> : null}
        {error ? <p className="form-error">{error}</p> : null}
        {footer}
      </div>
    );
  }

  if (step === "code") {
    return (
      <div className="auth-card">
        <form onSubmit={verifyCode}>
          <h1>Check your email</h1>
          <p className="auth-sub">
            We sent a code to <strong>{email.trim()}</strong>. It expires in 10
            minutes.
          </p>
          <label className="f">
            <span className="lbl">Code</span>
            <input
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]*"
              maxLength={6}
              required
              autoFocus
              className="auth-code"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            />
          </label>
          {notice ? <p className="form-ok">{notice}</p> : null}
          {error ? <p className="form-error">{error}</p> : null}
          <button
            className="btn btn-green auth-submit"
            disabled={busy || code.length < 6}
          >
            {busy ? "Checking…" : "Create account"}
          </button>
          {footer}
        </form>
      </div>
    );
  }

  return (
    <div className="auth-card">
      <form onSubmit={submit}>
        <h1>Create a staff account</h1>
        <p className="auth-sub">
          For group leads and volunteers who post events and news. After you
          confirm your email, you pick your group and a lead approves you.
        </p>
        <div className="f-row">
          <label className="f">
            <span className="lbl">First name</span>
            <input
              autoComplete="given-name"
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
          </label>
          <label className="f">
            <span className="lbl">Last name (optional)</span>
            <input
              autoComplete="family-name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </label>
        </div>
        <label className="f">
          <span className="lbl">Email</span>
          <input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        {/* Clerk mounts its bot check (Cloudflare Turnstile) here. */}
        <div id="clerk-captcha" />
        {error ? <p className="form-error">{error}</p> : null}
        <button className="btn btn-green auth-submit" disabled={busy}>
          {busy ? "Sending…" : "Confirm my email"}
        </button>
        <p className="auth-alt">
          Already have an account? <Link href="/login">Sign in</Link>
        </p>
      </form>
    </div>
  );
}
