import { ImageResponse } from 'next/og';

export const runtime = 'edge';

export default async function OGImage() {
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
          <div style={{ display: 'flex', gap: 12 }}>
            <div style={{ padding: '8px 14px', borderRadius: 999, background: 'rgba(204,0,0,.12)', border: '1px solid rgba(204,0,0,.38)', color: '#F04751', fontSize: 28 }}>AI-powered</div>
            <div style={{ padding: '8px 14px', borderRadius: 999, background: 'rgba(24,144,255,.12)', border: '1px solid rgba(24,144,255,.38)', color: '#40A9FF', fontSize: 28 }}>Verified traders</div>
          </div>
          <div style={{ fontSize: 96, fontWeight: 800, marginTop: 24 }}>Mancunian Trades Post</div>
          <div style={{ fontSize: 36, color: '#A7B5D4', marginTop: 8 }}>Find trusted local pros</div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
