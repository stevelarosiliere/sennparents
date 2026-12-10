import type { Metadata } from "next";
import Link from "next/link";
import Shield from "@/components/Shield";
import SignUpForm from "@/components/auth/SignUpForm";

export const metadata: Metadata = {
  title: "Staff Sign Up | Senn Parents",
};

export default function SignUpPage() {
  return (
    <main className="auth-page">
      <Link href="/" className="nav-mark">
        <Shield />
        <span>Senn Parents</span>
      </Link>
      <SignUpForm />
    </main>
  );
}
