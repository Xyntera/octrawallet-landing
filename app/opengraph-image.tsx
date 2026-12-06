import { ImageResponse } from 'next/og';

export const alt = 'Octra Wallet — Free PVAC Privacy Wallet for Octra (OCT)';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '72px',
          background:
            'radial-gradient(900px 500px at 85% -10%, rgba(10,132,255,0.45), transparent 60%), radial-gradient(700px 420px at -10% 110%, rgba(3,5,124,0.55), transparent 60%), #000000',
          color: '#ffffff',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            fontSize: 26,
            fontWeight: 600,
            letterSpacing: '0.14em',
            color: '#0A84FF',
            textTransform: 'uppercase',
          }}
        >
          <div style={{ width: 14, height: 14, borderRadius: 999, background: '#0A84FF' }} />
          Free · Open-source · Non-custodial
        </div>
        <div style={{ fontSize: 108, fontWeight: 800, letterSpacing: '-0.03em', marginTop: 28, lineHeight: 1.02 }}>
          Octra Wallet
        </div>
        <div style={{ fontSize: 40, color: 'rgba(235,235,245,0.72)', marginTop: 24, lineHeight: 1.35, maxWidth: 900 }}>
          The PVAC privacy wallet for Octra (OCT) — stealth transfers, live portfolio, and the first mobile Circles viewer.
        </div>
        <div style={{ display: 'flex', gap: 14, marginTop: 48 }}>
          {['v1.4.0', 'Android', 'Windows', 'macOS', 'Linux'].map((chip) => (
            <div
              key={chip}
              style={{
                padding: '10px 22px',
                borderRadius: 999,
                border: '1px solid rgba(255,255,255,0.22)',
                background: 'rgba(255,255,255,0.06)',
                fontSize: 26,
                fontWeight: 600,
              }}
            >
              {chip}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size }
  );
}
