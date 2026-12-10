"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { SignOutButton } from "@clerk/nextjs";
import { useStaffUser } from "@/components/staff/useStaffUser";
import Shield from "@/components/Shield";
import RequestGroup from "@/components/staff/RequestGroup";
import NamePrompt from "@/components/staff/NamePrompt";

export default function PendingPage() {
  const router = useRouter();
  const { loading, user } = useStaffUser();

  useEffect(() => {
    if (user !== null && user.role !== "pending" && user.role !== "denied") {
      router.replace("/dashboard");
    }
  }, [user, router]);

  if (
    loading ||
    user === null ||
    (user.role !== "pending" && user.role !== "denied")
  ) {
    return (
      <main className="auth-page">
        <p className="lede">Loading…</p>
      </main>
    );
  }

  if (!user.firstName && user.role === "pending") {
    return (
      <main className="auth-page">
        <NamePrompt user={user} />
      </main>
    );
  }

  return (
    <main className="auth-page">
      <div className="nav-mark">
        <Shield />
        <span>Senn Parents</span>
      </div>
      <div className="pending-card">
        {user.role === "denied" ? (
          <>
            <h1>Account not approved</h1>
            <p>
              An administrator reviewed your account and did not approve it for
              staff access. If you think this is a mistake, contact the Senn
              Parents team.
            </p>
          </>
        ) : (
          <>
            <h1>Account pending approval</h1>
            <p style={{ marginBottom: "1.5rem" }}>
              Thanks for signing up. Tell us which group you help with. One of
              its leads, or a site admin, approves you, and then you can post
              that group&apos;s events and announcements.
            </p>
            <RequestGroup requested={user.requestedGroup} />
          </>
        )}
      </div>
      <SignOutButton redirectUrl="/">
        <button className="dash-signout">Sign out</button>
      </SignOutButton>
    </main>
  );
}
