import type { Metadata } from "next";
import Link from "next/link";
import Shield from "@/components/Shield";
import VerifyEmailLink from "@/components/auth/VerifyEmailLink";

export const metadata: Metadata = {
  title: "Confirm Email | Senn Parents",
};

export default function VerifyPage() {
  return (
    <main className="auth-page">
      <Link href="/" className="nav-mark">
        <Shield />
        <span>Senn Parents</span>
      </Link>
      <VerifyEmailLink />
    </main>
  );
}
