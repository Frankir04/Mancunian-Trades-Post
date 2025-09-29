import { ImageResponse } from 'next/og';

export const runtime = 'edge';

export default async function TwitterImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#0B122B', // Manchester sky blue dark
          color: '#F5F7FA',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 1000, padding: 80 }}>
          <div style={{ fontSize: 80, fontWeight: 800 }}>Mancunian Trades Post</div>
          <div style={{ fontSize: 34, color: '#A7B5D4', marginTop: 6 }}>AI marketplace for trusted local pros</div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
