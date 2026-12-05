import { ImageResponse } from 'next/og';
import { WARD_NAME } from '@/lib/site';

// Generated at build time, so no image file needs to be stored in the repo.
export const alt = `${WARD_NAME} sacrament meeting planner`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: 80,
          background: '#1F5C7A',
          color: '#FFFFFF',
        }}
      >
        <div style={{ fontSize: 36, opacity: 0.85 }}>Sacrament meeting planner</div>
        <div style={{ fontSize: 96, fontWeight: 700, marginTop: 16 }}>{WARD_NAME}</div>
        <div style={{ fontSize: 36, marginTop: 24 }}>Plan, view, and print weekly programs</div>
      </div>
    ),
    { ...size },
  );
}
