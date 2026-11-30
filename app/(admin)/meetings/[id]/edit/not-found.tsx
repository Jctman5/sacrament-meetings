import Link from 'next/link';

export default function EditMeetingNotFound() {
  return (
    <div>
      <h1 className="font-serif text-3xl font-semibold">Meeting not found</h1>
      <p className="mt-3 text-muted">We could not find that meeting. It may have been deleted.</p>
      <Link href="/meetings" className="mt-4 inline-block font-semibold text-accent underline">
        Back to all meetings
      </Link>
    </div>
  );
}
