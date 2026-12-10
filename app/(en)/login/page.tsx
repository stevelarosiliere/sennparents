import type { Metadata } from "next";
import Link from "next/link";
import Shield from "@/components/Shield";
import SignInForm from "@/components/auth/SignInForm";

export const metadata: Metadata = {
  title: "Staff Login | Senn Parents",
};

export default function LoginPage() {
  return (
    <main className="auth-page">
      <Link href="/" className="nav-mark">
        <Shield />
        <span>Senn Parents</span>
      </Link>
      <SignInForm />
    </main>
  );
}
