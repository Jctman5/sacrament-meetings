import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';

// Second line of defense: the proxy already redirects, but layouts do not re-run on every
// client navigation, so server actions also check the session themselves.
async function AuthGate({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect('/login');

  return (
    <div>
      <p className="mb-6 rounded border border-accent bg-accent-soft px-3 py-2 text-sm text-accent">
        Leader area. Signed in as {session.user.email}.
      </p>
      {children}
    </div>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <p role="status" className="text-muted">
          Checking sign-in…
        </p>
      }
    >
      <AuthGate>{children}</AuthGate>
    </Suspense>
  );
}
