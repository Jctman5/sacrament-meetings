import Link from 'next/link';
import { auth, signOut } from '@/auth';

export default async function AuthStatus() {
  const session = await auth();

  if (!session?.user) {
    return (
      <Link
        href="/login"
        className="rounded border border-accent px-3 py-2 text-sm font-semibold text-accent hover:bg-accent-soft"
      >
        Sign in
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="text-muted">{session.user.name ?? session.user.email}</span>
      <form
        action={async () => {
          'use server';
          await signOut({ redirectTo: '/' });
        }}
      >
        <button
          type="submit"
          className="rounded border border-accent px-3 py-2 font-semibold text-accent hover:bg-accent-soft"
        >
          Sign out
        </button>
      </form>
    </div>
  );
}
