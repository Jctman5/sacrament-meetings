import { Suspense } from 'react';
import type { Metadata } from 'next';
import LoginForm from '@/components/LoginForm';

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Sign in to create, edit, and delete sacrament meeting programs.',
  robots: { index: false },
};

export default function LoginPage() {
  return (
    <div className="mx-auto w-full max-w-sm">
      <h1 className="font-serif text-3xl font-semibold">Sign in</h1>
      <p className="mt-2 mb-6 text-muted">Leaders sign in to create, edit, and delete meetings.</p>
      <Suspense fallback={<p className="text-muted">Loading…</p>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
