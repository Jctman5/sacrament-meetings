import Link from 'next/link';
import type { SacramentMeeting } from '@/lib/types';
import { MEETING_TYPE_LABELS } from '@/lib/types';
import { formatLongDate, getMostRecentSunday } from '@/lib/dates';
import { deleteMeeting } from '@/lib/actions';
import DeleteMeetingButton from './DeleteMeetingButton';

interface MeetingCardProps {
  meeting: SacramentMeeting;
  /** Show Edit and Delete controls (signed-in leaders only). */
  canEdit?: boolean;
}

export default function MeetingCard({ meeting, canEdit = false }: MeetingCardProps) {
  const isCurrent = meeting.date === getMostRecentSunday();
  const speakerCount = meeting.speakers.filter((s) => s.type === 'speaker').length;
  const musicCount = meeting.speakers.length - speakerCount;
  const dateLabel = formatLongDate(meeting.date);

  return (
    <li className="flex flex-col rounded-lg border border-rule bg-surface hover:border-accent">
      <Link href={`/meetings/${meeting.id}`} className="block flex-1 p-5">
        <h2 className="font-serif text-xl font-semibold">{dateLabel}</h2>
        <p className="mt-1 text-sm font-semibold text-accent">
          {MEETING_TYPE_LABELS[meeting.meetingType]}
          {isCurrent && (
            <span className="ml-2 rounded bg-highlight-soft px-2 py-0.5 text-highlight">This Sunday</span>
          )}
        </p>
        <dl className="mt-3 text-sm text-muted">
          <div className="flex gap-2">
            <dt className="font-semibold">Presiding:</dt>
            <dd>{meeting.presiding}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="font-semibold">Conducting:</dt>
            <dd>{meeting.conducting}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="font-semibold">Program:</dt>
            <dd>
              {speakerCount} {speakerCount === 1 ? 'speaker' : 'speakers'}, {musicCount} musical{' '}
              {musicCount === 1 ? 'number' : 'numbers'}
            </dd>
          </div>
        </dl>
      </Link>
      {canEdit && (
      <div className="flex items-center gap-4 border-t border-rule px-5 py-3">
        <Link
          href={`/meetings/${meeting.id}/edit`}
          aria-label={`Edit meeting on ${dateLabel}`}
          className="text-sm font-semibold text-accent underline"
        >
          Edit
        </Link>
        <form action={deleteMeeting.bind(null, meeting.id)}>
          <DeleteMeetingButton label={dateLabel} />
        </form>
      </div>
      )}
    </li>
  );
}
