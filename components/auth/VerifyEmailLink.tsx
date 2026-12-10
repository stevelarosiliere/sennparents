"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useClerk } from "@clerk/nextjs";
import { EmailLinkErrorCodeStatus, isEmailLinkError } from "@clerk/nextjs/errors";

type State = "checking" | "other-device" | "expired" | "failed";

/** Where the sign-up email link lands. Same browser: signs in and redirects. */
export default function VerifyEmailLink() {
  const clerk = useClerk();
  const [state, setState] = useState<State>("checking");
  const started = useRef(false);

  useEffect(() => {
    if (!clerk.loaded || started.current) return;
    started.current = true;
    clerk
      .handleEmailLinkVerification({
        redirectUrlComplete: "/dashboard",
        onVerifiedOnOtherDevice: () => setState("other-device"),
      })
      .catch((err: Error) => {
        setState(
          isEmailLinkError(err) && err.code === EmailLinkErrorCodeStatus.Expired
            ? "expired"
            : "failed",
        );
      });
  }, [clerk, clerk.loaded]);

  return (
    <div className="auth-card auth-card-center">
      {state === "checking" ? (
        <>
          <h1>Confirming your email…</h1>
          <p className="auth-sub">This takes a second.</p>
        </>
      ) : state === "other-device" ? (
        <>
          <h1>Email confirmed</h1>
          <p className="auth-sub">
            Go back to the tab or device where you started. It signs you in on
            its own. You can close this one.
          </p>
        </>
      ) : (
        <>
          <h1>{state === "expired" ? "That link expired" : "That link didn't work"}</h1>
          <p className="auth-sub">
            Links work once and expire after a while. Start again to get a new
            one.
          </p>
          <Link className="btn btn-green auth-submit" href="/signup">
            Start over
          </Link>
        </>
      )}
    </div>
  );
}
