import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import MeetingForm from '@/components/MeetingForm';
import { updateMeeting } from '@/lib/actions';
import { getMeetingById } from '@/lib/meetings-db';

async function EditContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();

  const meeting = await getMeetingById(Number(id));
  if (!meeting) notFound();

  return (
    <>
      <h1 className="mb-6 font-serif text-3xl font-semibold">Edit meeting</h1>
      <MeetingForm meeting={meeting} action={updateMeeting.bind(null, meeting.id)} submitLabel="Save changes" />
    </>
  );
}

export default function EditMeetingPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense
      fallback={
        <p role="status" className="text-muted">
          Loading meeting…
        </p>
      }
    >
      <EditContent params={params} />
    </Suspense>
  );
}
