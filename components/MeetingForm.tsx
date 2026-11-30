'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import type { SacramentMeeting } from '@/lib/types';
import { MEETING_TYPE_LABELS } from '@/lib/types';
import { SPEAKER_ROWS, initialState, toFormValues, type State } from '@/lib/meeting-form';

interface MeetingFormProps {
  meeting?: SacramentMeeting;
  action: (state: State, formData: FormData) => Promise<State>;
  submitLabel: string;
}

interface FieldProps {
  state: State;
  name: string;
  label: string;
  hint?: string;
  children: (a11y: { id: string; 'aria-invalid': true | undefined; 'aria-describedby': string }) => React.ReactNode;
}

const inputClass = 'mt-1 w-full rounded border border-rule bg-surface px-3 py-2';

function Field({ state, name, label, hint, children }: FieldProps) {
  const id = `field-${name}`;
  const errors = state.errors[name];
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold">
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      )}
      {children({
        id,
        'aria-invalid': errors && errors.length > 0 ? true : undefined,
        'aria-describedby': `${hint ? `${id}-hint ` : ''}${id}-error`,
      })}
      <div id={`${id}-error`} aria-live="polite" className="mt-1 text-sm text-red-700">
        {errors?.map((e) => <p key={e}>{e}</p>)}
      </div>
    </div>
  );
}

export default function MeetingForm({ meeting, action, submitLabel }: MeetingFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const defaults = toFormValues(meeting);
  const val = (name: string): string => state.values?.[name] ?? defaults[name] ?? '';

  const text = (name: string, label: string, opts?: { type?: string; hint?: string }) => (
    <Field state={state} name={name} label={label} hint={opts?.hint}>
      {(a11y) => (
        <input {...a11y} name={name} type={opts?.type ?? 'text'} defaultValue={val(name)} className={inputClass} />
      )}
    </Field>
  );

  const hymn = (prefix: string, label: string) => (
    <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
      <Field state={state} name={`${prefix}Number`} label={`${label} number`}>
        {(a11y) => (
          <input
            {...a11y}
            name={`${prefix}Number`}
            type="text"
            inputMode="numeric"
            defaultValue={val(`${prefix}Number`)}
            className={inputClass}
          />
        )}
      </Field>
      {text(`${prefix}Title`, `${label} title`)}
    </div>
  );

  return (
    <form action={formAction} className="space-y-6" noValidate>
      <div role="alert">
        {state.message && <p className="rounded border border-red-700 px-3 py-2 text-red-700">{state.message}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {text('date', 'Date', { type: 'date' })}
        <Field state={state} name="meetingType" label="Meeting type">
          {(a11y) => (
            <select {...a11y} name="meetingType" defaultValue={val('meetingType')} className={inputClass}>
              {Object.entries(MEETING_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          )}
        </Field>
        {text('presiding', 'Presiding')}
        {text('conducting', 'Conducting')}
      </div>

      <Field state={state} name="announcements" label="Announcements" hint="One announcement per line. Optional.">
        {(a11y) => (
          <textarea {...a11y} name="announcements" rows={3} defaultValue={val('announcements')} className={inputClass} />
        )}
      </Field>

      {hymn('openingHymn', 'Opening hymn')}
      {text('openingPrayer', 'Opening prayer')}

      <Field state={state} name="wardBusiness" label="Ward business" hint="One item per line. Optional.">
        {(a11y) => (
          <textarea {...a11y} name="wardBusiness" rows={3} defaultValue={val('wardBusiness')} className={inputClass} />
        )}
      </Field>

      <div className="flex items-center gap-2">
        <input
          id="field-stakeBusiness"
          name="stakeBusiness"
          type="checkbox"
          defaultChecked={val('stakeBusiness') === 'on'}
          className="h-4 w-4"
        />
        <label htmlFor="field-stakeBusiness" className="text-sm font-semibold">
          Stake business will be presented
        </label>
      </div>

      {hymn('sacramentHymn', 'Sacrament hymn')}

      <fieldset aria-describedby="field-speakers-error" className="space-y-4 rounded border border-rule p-4">
        <legend className="px-1 text-sm font-semibold">Speakers and musical numbers</legend>
        <p className="text-sm text-muted">Leave a row blank to skip it. Each filled row needs a name and a topic.</p>
        {Array.from({ length: SPEAKER_ROWS }, (_, i) => (
          <div key={i} className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor={`speakerName${i}`} className="block text-sm font-semibold">
                {`Item ${i + 1} name`}
              </label>
              <input
                id={`speakerName${i}`}
                name={`speakerName${i}`}
                type="text"
                defaultValue={val(`speakerName${i}`)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor={`speakerTopic${i}`} className="block text-sm font-semibold">
                {`Item ${i + 1} topic`}
              </label>
              <input
                id={`speakerTopic${i}`}
                name={`speakerTopic${i}`}
                type="text"
                defaultValue={val(`speakerTopic${i}`)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor={`speakerType${i}`} className="block text-sm font-semibold">
                {`Item ${i + 1} type`}
              </label>
              <select
                id={`speakerType${i}`}
                name={`speakerType${i}`}
                defaultValue={val(`speakerType${i}`) || 'speaker'}
                className={inputClass}
              >
                <option value="speaker">Speaker</option>
                <option value="musical-number">Musical number</option>
              </select>
            </div>
          </div>
        ))}
        <div id="field-speakers-error" aria-live="polite" className="text-sm text-red-700">
          {state.errors.speakers?.map((e) => <p key={e}>{e}</p>)}
        </div>
      </fieldset>

      {hymn('closingHymn', 'Closing hymn')}
      {text('closingPrayer', 'Closing prayer')}

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={isPending}
          className="rounded bg-accent px-5 py-3 font-semibold text-white hover:opacity-90 disabled:opacity-60"
        >
          {isPending ? 'Saving…' : submitLabel}
        </button>
        <Link href="/meetings" className="font-semibold text-accent underline">
          Cancel
        </Link>
      </div>
    </form>
  );
}
