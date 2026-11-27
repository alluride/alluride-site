import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false, follow: false },
};

async function ErrorAwareForm({ searchParams }: { searchParams: PageProps<"/admin/login">["searchParams"] }) {
  const sp = await searchParams;
  const error = sp.error === "link" ? "That sign-in link didn't work or has expired. Request a new one." : undefined;
  return <LoginForm error={error} />;
}

export default function AdminLoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-heading text-3xl font-extrabold tracking-tight">Alluride admin</h1>
      <p className="mt-2 text-muted">We&apos;ll email you a one-time sign-in link. No password needed.</p>
      <div className="mt-8 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/5">
        <Suspense fallback={<LoginForm />}>
          <ErrorAwareForm searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
