import type { Metadata } from 'next';
import MeetingForm from '@/components/MeetingForm';
import { createMeeting } from '@/lib/actions';

export const metadata: Metadata = { title: 'Create meeting' };

export default function NewMeetingPage() {
  return (
    <div>
      <h1 className="mb-6 font-serif text-3xl font-semibold">Create meeting</h1>
      <MeetingForm action={createMeeting} submitLabel="Create meeting" />
    </div>
  );
}
