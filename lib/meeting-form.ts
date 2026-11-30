import type { SacramentMeeting } from './types';

export const SPEAKER_ROWS = 5;

export type State = {
  message: string | null;
  errors: Record<string, string[] | undefined>;
  /** The submitted values, so the form keeps what the user typed after a failed submit. */
  values?: Record<string, string>;
};

export const initialState: State = { message: null, errors: {} };

/** Flatten a meeting into the form's field names (used as default values). */
export function toFormValues(m?: SacramentMeeting): Record<string, string> {
  if (!m) return { meetingType: 'regular', stakeBusiness: '' };

  const values: Record<string, string> = {
    date: m.date,
    meetingType: m.meetingType,
    presiding: m.presiding,
    conducting: m.conducting,
    announcements: (m.announcements ?? []).join('\n'),
    openingHymnNumber: String(m.openingHymn.number),
    openingHymnTitle: m.openingHymn.title,
    openingPrayer: m.openingPrayer,
    wardBusiness: m.wardBusiness.map((b) => b.description).join('\n'),
    stakeBusiness: m.stakeBusiness ? 'on' : '',
    sacramentHymnNumber: String(m.sacramentHymn.number),
    sacramentHymnTitle: m.sacramentHymn.title,
    closingHymnNumber: String(m.closingHymn.number),
    closingHymnTitle: m.closingHymn.title,
    closingPrayer: m.closingPrayer,
  };
  m.speakers.slice(0, SPEAKER_ROWS).forEach((s, i) => {
    values[`speakerName${i}`] = s.name;
    values[`speakerTopic${i}`] = s.topic;
    values[`speakerType${i}`] = s.type;
  });
  return values;
}
