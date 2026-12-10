"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth, useSignIn } from "@clerk/nextjs";
import { errorCode, errorText } from "./authError";
import { navigateTo } from "./finish";

export default function SignInForm() {
  const router = useRouter();
  const { isSignedIn } = useAuth();
  const { signIn, fetchStatus } = useSignIn();
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<React.ReactNode>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const busy = fetchStatus === "fetching";

  useEffect(() => {
    if (isSignedIn) router.replace("/dashboard");
  }, [isSignedIn, router]);

  async function sendCode(e?: React.FormEvent) {
    e?.preventDefault();
    setError(null);
    setNotice(null);
    // A resend reuses the sign-in that the first send created.
    const { error } = await signIn.emailCode.sendCode(
      step === "code" ? undefined : { emailAddress: email.trim() },
    );
    if (error) {
      if (errorCode(error) === "form_identifier_not_found") {
        setError(
          <>
            No account uses that email.{" "}
            <Link href="/signup">Create one instead.</Link>
          </>,
        );
      } else {
        setError(errorText(error));
      }
      return;
    }
    setStep("code");
    if (!e) setNotice("We sent a new code.");
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const { error } = await signIn.emailCode.verifyCode({ code: code.trim() });
    if (error) {
      setError(errorText(error));
      return;
    }
    if (signIn.status !== "complete") {
      setError(
        "Your account needs another sign-in step this page doesn't support yet. Contact the Senn Parents team.",
      );
      return;
    }
    const done = await signIn.finalize({
      navigate: navigateTo(router, "/dashboard"),
    });
    if (done.error) setError(errorText(done.error));
  }

  function startOver() {
    void signIn.reset();
    setStep("email");
    setCode("");
    setError(null);
    setNotice(null);
  }

  return (
    <div className="auth-card">
      {step === "email" ? (
        <form onSubmit={sendCode}>
          <h1>Staff sign in</h1>
          <p className="auth-sub">
            Enter your email and we&apos;ll send you a 6-digit code. No
            password needed.
          </p>
          <label className="f">
            <span className="lbl">Email</span>
            <input
              type="email"
              autoComplete="email"
              required
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          {error ? <p className="form-error">{error}</p> : null}
          <button className="btn btn-green auth-submit" disabled={busy}>
            {busy ? "Sending…" : "Email me a code"}
          </button>
          <p className="auth-alt">
            New volunteer? <Link href="/signup">Create an account</Link>
          </p>
        </form>
      ) : (
        <form onSubmit={verify}>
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
            {busy ? "Checking…" : "Sign in"}
          </button>
          <p className="auth-alt">
            <button type="button" className="auth-link" onClick={() => void sendCode()} disabled={busy}>
              Send a new code
            </button>
            {" · "}
            <button type="button" className="auth-link" onClick={startOver}>
              Use a different email
            </button>
          </p>
        </form>
      )}
    </div>
  );
}
