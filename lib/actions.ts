'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { AuthError } from 'next-auth';
import { auth, signIn } from '@/auth';
import * as db from './meetings-db';
import { parseISODate, toISODate } from './dates';
import { SPEAKER_ROWS, type State } from './meeting-form';
import type { SacramentMeeting } from './types';

const hymnNumber = z
  .string()
  .trim()
  .regex(/^\d+$/, 'Enter the hymn number using digits only')
  .transform(Number)
  .pipe(z.number().min(1, 'Hymn number must be between 1 and 1000').max(1000, 'Hymn number must be between 1 and 1000'));

const required = (label: string) =>
  z.string().trim().min(1, `${label} is required`).max(255, `${label} must be 255 characters or fewer`);

const speakerMessage = 'Each speaker or musical number needs both a name and a topic';

const MeetingFormSchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a valid date')
    .refine((v) => toISODate(parseISODate(v)) === v, 'Choose a valid date'),
  meetingType: z.enum(['testimony', 'regular', 'stake', 'general'], { message: 'Choose a meeting type' }),
  presiding: required('Presiding'),
  conducting: required('Conducting'),
  announcements: z.array(z.string().max(500, 'Each announcement must be 500 characters or fewer')),
  openingHymnNumber: hymnNumber,
  openingHymnTitle: required('Opening hymn title'),
  openingPrayer: required('Opening prayer'),
  wardBusiness: z.array(z.string().max(500, 'Each item must be 500 characters or fewer')),
  stakeBusiness: z.boolean(),
  sacramentHymnNumber: hymnNumber,
  sacramentHymnTitle: required('Sacrament hymn title'),
  speakers: z.array(
    z.object({
      name: z.string().trim().min(1, speakerMessage).max(255, 'Names must be 255 characters or fewer'),
      topic: z.string().trim().min(1, speakerMessage).max(255, 'Topics must be 255 characters or fewer'),
      type: z.enum(['speaker', 'musical-number']),
    }),
  ),
  closingHymnNumber: hymnNumber,
  closingHymnTitle: required('Closing hymn title'),
  closingPrayer: required('Closing prayer'),
});

type MeetingFormData = z.output<typeof MeetingFormSchema>;

/** Pull raw values out of FormData (nothing is trusted until safeParse succeeds). */
function readForm(formData: FormData) {
  const get = (key: string): string => String(formData.get(key) ?? '');
  const lines = (key: string): string[] =>
    get(key)
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

  const speakers: { name: string; topic: string; type: string }[] = [];
  for (let i = 0; i < SPEAKER_ROWS; i++) {
    const name = get(`speakerName${i}`).trim();
    const topic = get(`speakerTopic${i}`).trim();
    if (!name && !topic) continue; // blank rows are ignored
    speakers.push({ name, topic, type: get(`speakerType${i}`) });
  }

  return {
    date: get('date'),
    meetingType: get('meetingType'),
    presiding: get('presiding'),
    conducting: get('conducting'),
    announcements: lines('announcements'),
    openingHymnNumber: get('openingHymnNumber'),
    openingHymnTitle: get('openingHymnTitle'),
    openingPrayer: get('openingPrayer'),
    wardBusiness: lines('wardBusiness'),
    stakeBusiness: formData.get('stakeBusiness') === 'on',
    sacramentHymnNumber: get('sacramentHymnNumber'),
    sacramentHymnTitle: get('sacramentHymnTitle'),
    speakers,
    closingHymnNumber: get('closingHymnNumber'),
    closingHymnTitle: get('closingHymnTitle'),
    closingPrayer: get('closingPrayer'),
  };
}

function valuesOf(formData: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === 'string' && !key.startsWith('$')) values[key] = value;
  }
  values.stakeBusiness = formData.get('stakeBusiness') === 'on' ? 'on' : '';
  return values;
}

function dedupe(errors: Record<string, string[] | undefined>): Record<string, string[] | undefined> {
  const result: Record<string, string[] | undefined> = {};
  for (const [key, list] of Object.entries(errors)) result[key] = list ? [...new Set(list)] : list;
  return result;
}

function toMeeting(d: MeetingFormData): Omit<SacramentMeeting, 'id'> {
  return {
    date: d.date,
    meetingType: d.meetingType,
    presiding: d.presiding,
    conducting: d.conducting,
    announcements: d.announcements,
    openingHymn: { number: d.openingHymnNumber, title: d.openingHymnTitle },
    openingPrayer: d.openingPrayer,
    wardBusiness: d.wardBusiness.map((description) => ({ description })),
    stakeBusiness: d.stakeBusiness,
    sacramentHymn: { number: d.sacramentHymnNumber, title: d.sacramentHymnTitle },
    speakers: d.speakers,
    closingHymn: { number: d.closingHymnNumber, title: d.closingHymnTitle },
    closingPrayer: d.closingPrayer,
  };
}

/** Every mutation re-checks the session on the server. Never trust the client. */
async function requireSession(): Promise<void> {
  const session = await auth();
  if (!session?.user) redirect('/login');
}

function isUniqueViolation(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === '23505';
}

const duplicateDate = (formData: FormData): State => ({
  message: 'A meeting already exists for that date.',
  errors: { date: ['A meeting already exists for this date. Choose a different Sunday or edit the existing one.'] },
  values: valuesOf(formData),
});

export async function createMeeting(_prevState: State, formData: FormData): Promise<State> {
  await requireSession();
  const parsed = MeetingFormSchema.safeParse(readForm(formData));
  if (!parsed.success) {
    return {
      message: 'Please fix the errors below.',
      errors: dedupe(parsed.error.flatten().fieldErrors),
      values: valuesOf(formData),
    };
  }

  try {
    await db.addMeeting(toMeeting(parsed.data));
  } catch (error) {
    if (isUniqueViolation(error)) return duplicateDate(formData);
    console.error('createMeeting failed:', error);
    throw new Error('We could not create the meeting. Please try again.');
  }

  revalidatePath('/meetings');
  redirect('/meetings');
}

export async function updateMeeting(id: number, _prevState: State, formData: FormData): Promise<State> {
  await requireSession();
  const parsed = MeetingFormSchema.safeParse(readForm(formData));
  if (!parsed.success) {
    return {
      message: 'Please fix the errors below.',
      errors: dedupe(parsed.error.flatten().fieldErrors),
      values: valuesOf(formData),
    };
  }

  let updated: SacramentMeeting | undefined;
  try {
    updated = await db.updateMeeting(id, toMeeting(parsed.data));
  } catch (error) {
    if (isUniqueViolation(error)) return duplicateDate(formData);
    console.error('updateMeeting failed:', error);
    throw new Error('We could not save your changes. Please try again.');
  }
  if (!updated) throw new Error('That meeting no longer exists.');

  revalidatePath('/meetings');
  revalidatePath(`/meetings/${id}`);
  redirect('/meetings');
}

export async function deleteMeeting(id: number): Promise<void> {
  await requireSession();
  try {
    await db.deleteMeeting(id);
  } catch (error) {
    console.error('deleteMeeting failed:', error);
    throw new Error('We could not delete the meeting. Please try again.');
  }

  revalidatePath('/meetings');
  redirect('/meetings');
}

export async function authenticate(prevState: string | undefined, formData: FormData): Promise<string | undefined> {
  try {
    await signIn('credentials', formData);
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case 'CredentialsSignin':
          return 'Invalid email or password.';
        default:
          return 'Something went wrong. Please try again.';
      }
    }
    throw error; // re-throw so Next.js can handle the redirect after a successful sign-in
  }
}
