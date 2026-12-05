import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import MeetingCard from '@/components/MeetingCard';
import MeetingSearch from '@/components/MeetingSearch';
import Pagination from '@/components/Pagination';
import { auth } from '@/auth';
import { PAGE_SIZE, getMeetingsPage } from '@/lib/meetings-db';

export const metadata: Metadata = {
  title: 'All meetings',
  description: 'Browse, search, and print weekly sacrament meeting programs.',
};

type SearchParams = Promise<{ query?: string | string[]; page?: string | string[] }>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

async function MeetingResults({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const query = (first(sp.query) ?? '').trim();
  const requestedPage = Number.parseInt(first(sp.page) ?? '1', 10);

  const session = await auth();
  const canEdit = Boolean(session?.user);

  const { meetings, total, page, totalPages } = await getMeetingsPage({
    query,
    page: Number.isFinite(requestedPage) ? requestedPage : 1,
  });

  if (meetings.length === 0) {
    return (
      <p role="status" className="mt-6 text-muted">
        {query ? `No meetings match “${query}”.` : 'No meetings have been planned yet.'}
      </p>
    );
  }

  const start = (page - 1) * PAGE_SIZE + 1;
  const end = start + meetings.length - 1;

  return (
    <>
      <p role="status" className="mt-4 text-sm text-muted">
        Showing {start}–{end} of {total} {total === 1 ? 'meeting' : 'meetings'}
        {query ? ` matching “${query}”` : ''}
      </p>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2">
        {meetings.map((m) => (
          <MeetingCard key={m.id} meeting={m} canEdit={canEdit} />
        ))}
      </ul>
      <Pagination totalPages={totalPages} />
    </>
  );
}

async function NewMeetingLink() {
  const session = await auth();
  if (!session?.user) return null;
  return (
    <Link
      href="/meetings/new"
      className="rounded bg-accent px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
    >
      New meeting
    </Link>
  );
}

export default function MeetingsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-3xl font-semibold">All meetings</h1>
        <Suspense fallback={null}>
          <NewMeetingLink />
        </Suspense>
      </div>
      <div className="mt-4">
        <Suspense fallback={<div className="h-10 rounded bg-rule" />}>
          <MeetingSearch />
        </Suspense>
      </div>
      <Suspense
        fallback={
          <p role="status" className="mt-6 text-muted">
            Loading meetings…
          </p>
        }
      >
        <MeetingResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
