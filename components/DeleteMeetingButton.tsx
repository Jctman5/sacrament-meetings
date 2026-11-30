'use client';

interface DeleteMeetingButtonProps {
  label: string;
}

export default function DeleteMeetingButton({ label }: DeleteMeetingButtonProps) {
  return (
    <button
      type="submit"
      aria-label={`Delete meeting on ${label}`}
      onClick={(e) => {
        if (!window.confirm(`Delete the meeting on ${label}? This cannot be undone.`)) e.preventDefault();
      }}
      className="text-sm font-semibold text-red-700 underline hover:text-red-900"
    >
      Delete
    </button>
  );
}
