'use client';

import Link from 'next/link';

export default function MeetingsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div role="alert">
      <h1 className="font-serif text-3xl font-semibold">Something went wrong</h1>
      <p className="mt-3 text-muted">{error.message || 'An unexpected error occurred while loading meetings.'}</p>
      <div className="mt-4 flex items-center gap-4">
        <button
          type="button"
          onClick={() => reset()}
          className="rounded bg-accent px-5 py-3 font-semibold text-white hover:opacity-90"
        >
          Try again
        </button>
        <Link href="/meetings" className="font-semibold text-accent underline">
          Back to all meetings
        </Link>
      </div>
    </div>
  );
}
