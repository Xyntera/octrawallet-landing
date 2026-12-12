'use client';
import { useEffect, useRef, useState } from 'react';

/**
 * Inbuilt motion graphics — every scene is a native React component
 * rendering inline SVG elements animated by our own CSS (globals.css
 * .sig-* keyframes). No SVG image files, no posters, no iframes:
 * editable, themeable, synced to UI state, paused off-screen, and
 * resting at a composed final state under prefers-reduced-motion.
 * Art direction: soft mineral fields, porcelain cards, dimensional
 * shadows, orbit lines — MetaMask colour-inside-cards discipline.
 */

const F = 'Inter, system-ui, sans-serif';

function Frame({ bg, children }: { bg: string; children: React.ReactNode }) {
  return (
    <>
      <rect width="800" height="560" fill={bg} />
      <ellipse className="sig-orbit" cx="400" cy="280" rx="330" ry="190" fill="none" stroke="rgba(20,60,50,.18)" strokeWidth="1.5" />
      <ellipse className="sig-orbit sig-orbit--b" cx="400" cy="280" rx="300" ry="215" fill="none" stroke="rgba(20,60,50,.12)" strokeWidth="1.5" transform="rotate(-14 400 280)" />
      {children}
    </>
  );
}
function Chip({ x, y, label, dot = '#0E7A52' }: { x: number; y: number; label: string; dot?: string }) {
  const w = label.length * 11 + 64;
  return (
    <g className="sig-float-b">
      <rect x={x} y={y} width={w} height="52" rx="26" fill="#fff" stroke="rgba(0,0,0,.06)" />
      <circle cx={x + 30} cy={y + 26} r="8" fill={dot} className="sig-pulse" />
      <text x={x + 48} y={y + 33} fontFamily={F} fontSize="21" fontWeight="700" fill="#123528">{label}</text>
    </g>
  );
}
function Card({ x, y, w = 340, h = 210, fill = '#fff', rotate = 0, cls = 'sig-float', children }: any) {
  return (
    <g className={cls} transform={`rotate(${rotate} ${x + w / 2} ${y + h / 2})`}>
      <rect x={x} y={y + 14} width={w} height={h} rx="30" fill="rgba(10,40,60,.16)" />
      <rect x={x} y={y} width={w} height={h} rx="30" fill={fill} stroke="rgba(255,255,255,.7)" />
      {children}
    </g>
  );
}
function Ring({ cx, cy, r, stroke = '#0000DB', w = 14, cls = '' }: any) {
  return <circle className={cls} cx={cx} cy={cy} r={r} fill="none" stroke={stroke} strokeWidth={w} />;
}
function T({ x, y, s = 20, w = 600, fill = '#123528', children, anchor }: any) {
  return <text x={x} y={y} fontFamily={F} fontSize={s} fontWeight={w} fill={fill} textAnchor={anchor}>{children}</text>;
}

const SCENES: Record<string, () => React.ReactNode> = {
  '01-balances': () => (
    <Frame bg="#dbe5ff">
      <Card x={110} y={120} fill="url(#sigBlue)" rotate={-5}>
        <T x={150} y={180} s={24} fill="rgba(255,255,255,.9)">Public balance</T>
        <T x={150} y={248} s={58} w={800} fill="#fff">1,139.67</T>
        <T x={150} y={292} s={20} fill="rgba(255,255,255,.85)">Available to send · OCT</T>
        <Ring cx={408} cy={168} r={17} stroke="#fff" w={7} />
      </Card>
      <Card x={330} y={240} fill="url(#sigGreen)" rotate={3} cls="sig-float-b">
        <T x={372} y={300} s={24} fill="rgba(255,255,255,.9)">Private balance</T>
        <T x={372} y={368} s={58} w={800} fill="#fff">137.04</T>
        <T x={372} y={412} s={20} fill="rgba(255,255,255,.85)">PVAC encrypted · OCT</T>
        <Ring cx={628} cy={288} r={17} stroke="#fff" w={7} />
      </Card>
      <Chip x={300} y={478} label="Encrypted" />
    </Frame>
  ),
  '02-stealth': () => (
    <Frame bg="#dceee4">
      <path className="sig-flow" d="M250 280 C 340 220, 460 340, 550 280" fill="none" stroke="#0E7A52" strokeWidth="3" strokeDasharray="8 10" />
      <Card x={70} y={200} w={230} h={150} rotate={-2}>
        <T x={105} y={268} s={34} w={800}>Sender</T><T x={105} y={304} s={20} fill="#5a6b62">Wallet A</T>
      </Card>
      <Card x={500} y={200} w={230} h={150} rotate={2} cls="sig-float-b">
        <T x={535} y={268} s={34} w={800}>Recipient</T><T x={535} y={304} s={20} fill="#5a6b62">Wallet B</T>
      </Card>
      <circle cx="400" cy="280" r="72" fill="#bfe6d2" className="sig-pulse" />
      <circle cx="400" cy="280" r="52" fill="url(#sigGreen)" />
      <Ring cx={400} cy={280} r={20} stroke="#fff" w={8} />
      <Chip x={295} y={440} label="Sent privately" />
    </Frame>
  ),
  '03-portfolio': () => (
    <Frame bg="#e1e7d8">
      <Card x={170} y={110} w={460} h={330} rotate={-2}>
        <T x={215} y={180} s={24} fill="#5a6b62">Portfolio</T>
        <T x={215} y={248} s={62} w={800}>$89.14</T>
        <rect x={470} y={150} width="118" height="40" rx="20" fill="#d9f2e2" />
        <T x={492} y={177} s={19} w={700} fill="#0A5C3F">+34.48%</T>
        <polyline className="sig-draw" points="215,400 290,368 355,382 425,322 495,336 575,272" fill="none" stroke="#0E7A52" strokeWidth="5" strokeLinecap="round" />
        <T x={215} y={428} s={17} fill="#8a958c">1D  7D  1M  1Y</T>
      </Card>
      <Chip x={520} y={452} label="Live price" dot="#0066D6" />
    </Frame>
  ),
  '04-wallets': () => (
    <Frame bg="#dedcf0">
      {[0, 1, 2].map((i) => (
        <Card key={i} x={190 + i * 46} y={120 + i * 62} w={380} h={150} rotate={i === 1 ? 0 : i ? 3 : -3} cls={i % 2 ? 'sig-float-b' : 'sig-float'}>
          <circle cx={240 + i * 46} cy={185 + i * 62} r="24" fill={['#0066D6', '#0E7A52', '#5E5CE6'][i]} />
          <T x={285 + i * 46} y={180 + i * 62} s={28} w={800}>{['Wallet 1', 'Wallet 2', 'Watch-only'][i]}</T>
          <T x={285 + i * 46} y={214 + i * 62} s={19} fill="#6b7280">{['Main · 1,276.71 OCT', 'Private · encrypted', 'Read-only · no keys'][i]}</T>
        </Card>
      ))}
      <Chip x={300} y={478} label="One tap switch" dot="#5E5CE6" />
    </Frame>
  ),
  '05-swap': () => (
    <Frame bg="#e6ebd4">
      <Card x={90} y={190} w={250} h={180} rotate={-3}>
        <Ring cx={150} cy={248} r={22} w={9} /><T x={190} y={260} s={32} w={800}>OCT</T>
        <T x={125} y={322} s={24} fill="#5a6b62">25.00</T>
      </Card>
      <Card x={460} y={190} w={250} h={180} rotate={3} cls="sig-float-b">
        <circle cx="520" cy="248" r="24" fill="#0E7A52" /><T x={560} y={260} s={32} w={800}>wOCT</T>
        <T x={495} y={322} s={24} fill="#5a6b62">≈ 25.00</T>
      </Card>
      <g className="sig-spin-slow"><circle cx="400" cy="280" r="44" fill="#0a0a0a" />
        <path d="M378 268 h34 m-10 -10 10 10 -10 10 M422 296 h-34 m10 -10 -10 10 10 10" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" /></g>
      <Chip x={290} y={448} label="Quote before approval" dot="#0066D6" />
    </Frame>
  ),
  '06-bridge': () => (
    <Frame bg="#dce5f0">
      <path className="sig-flow" d="M120 360 C 280 200, 520 200, 680 360" fill="none" stroke="#0066D6" strokeWidth="4" strokeDasharray="10 12" />
      <Card x={70} y={330} w={230} h={140} rotate={-2}><Ring cx={130} cy={392} r={22} w={9} /><T x={170} y={404} s={30} w={800}>OCT</T><T x={105} y={440} s={19} fill="#5a6b62">Octra network</T></Card>
      <Card x={500} y={330} w={230} h={140} rotate={2} cls="sig-float-b"><circle cx="560" cy="392" r="24" fill="#627EEA" /><T x={600} y={404} s={30} w={800}>wOCT</T><T x={535} y={440} s={19} fill="#5a6b62">Ethereum</T></Card>
      <circle className="sig-travel" cx="400" cy="238" r="16" fill="#0066D6" stroke="#fff" strokeWidth="5" />
      <Chip x={300} y={96} label="Bridge both ways" dot="#0066D6" />
    </Frame>
  ),
  '07-pvac': () => (
    <Frame bg="#d8e9de">
      <g className="sig-float">
        <rect x="270" y="120" width="260" height="300" rx="42" fill="#0c241a" transform="rotate(-4 400 270)" />
        <rect x="300" y="150" width="200" height="240" rx="30" fill="#123528" transform="rotate(-4 400 270)" />
        <Ring cx={400} cy={240} r={42} stroke="#7ED3A8" w={13} cls="sig-pulse" />
        <T x={400} y={348} s={38} w={800} fill="#fff" anchor="middle">PVAC</T>
        <T x={400} y={378} s={16} fill="#9fd8ba" anchor="middle">NATIVE CORE</T>
      </g>
      {[180, 270, 360].map((y) => (<path key={y} className="sig-flow" d={`M90 ${y} H250 M550 ${y} H710`} stroke="#0E7A52" strokeWidth="3" strokeDasharray="7 9" fill="none" />))}
      <Chip x={290} y={468} label="On-device proof" />
    </Frame>
  ),
  '08-encrypted-compute': () => (
    <Frame bg="#e2ebe8">
      {[0, 1, 2].map((i) => (
        <g key={i} className={i % 2 ? 'sig-float-b' : 'sig-float'}>
          <rect x={110 + i * 215} y={215} width="170" height="150" rx="28" fill={i === 1 ? 'url(#sigGreen)' : '#fff'} stroke="rgba(0,0,0,.06)" />
          <T x={195 + i * 215} y={285} s={30} w={800} fill={i === 1 ? '#fff' : '#123528'} anchor="middle">{['Value', 'Cipher', 'Result'][i]}</T>
          <T x={195 + i * 215} y={322} s={18} fill={i === 1 ? 'rgba(255,255,255,.85)' : '#6b7280'} anchor="middle">{['yours', 'computed on', 'yours only'][i]}</T>
        </g>
      ))}
      <path className="sig-flow" d="M285 290 H320 M500 290 H535" stroke="#0E7A52" strokeWidth="4" strokeDasharray="7 8" />
      <Chip x={260} y={448} label="Use it without revealing it" />
    </Frame>
  ),
  '09-circles': () => (
    <Frame bg="#e3e1f1">
      <circle cx="400" cy="275" r="118" fill="none" stroke="#5E5CE6" strokeWidth="3" strokeDasharray="6 10" className="sig-spin-slow" style={{ transformOrigin: '400px 275px' }} />
      <circle cx="400" cy="275" r="76" fill="#fff" stroke="rgba(0,0,0,.06)" />
      <Ring cx={400} cy={262} r={30} stroke="#5E5CE6" w={12} cls="sig-pulse" />
      <T x={400} y={330} s={21} w={800} anchor="middle">Circle</T>
      {[[400, 140], [535, 340], [265, 340]].map(([cx, cy], i) => (
        <g key={i} className="sig-float-b"><circle cx={cx} cy={cy} r="34" fill="#fff" stroke="rgba(0,0,0,.06)" />
          <circle cx={cx} cy={cy} r="12" fill={['#0066D6', '#0E7A52', '#5E5CE6'][i]} /></g>
      ))}
      <Chip x={270} y={468} label="Private programs" dot="#5E5CE6" />
    </Frame>
  ),
  '10-custody': () => (
    <Frame bg="#e1e7de">
      <Card x={230} y={120} w={340} h={320} rotate={-2}>
        <circle cx="400" cy="235" r="58" fill="#0a0a0a" />
        <rect x="378" y="232" width="44" height="36" rx="9" fill="#fff" />
        <path d="M386 232 v-14 a14 14 0 0 1 28 0 v14" fill="none" stroke="#fff" strokeWidth="7" />
        <T x={400} y={348} s={30} w={800} anchor="middle">Your keys</T>
        <T x={400} y={384} s={20} fill="#5a6b62" anchor="middle">never leave this device</T>
      </Card>
      <Chip x={275} y={478} label="No wallet server" />
    </Frame>
  ),
  '11-history': () => (
    <Frame bg="#e5e9ee">
      <Card x={190} y={95} w={420} h={370} rotate={-1}>
        <T x={235} y={160} s={28} w={800}>History</T>
        {[0, 1, 2, 3].map((i) => (
          <g key={i} className="sig-row" style={{ animationDelay: `${i * 0.35}s` }}>
            <circle cx="262" cy={215 + i * 62} r="17" fill={i % 2 ? '#d9f2e2' : '#dbeafe'} />
            <rect x="298" y={202 + i * 62} width={190 - i * 22} height="16" rx="8" fill="#d5dbe3" />
            <T x={575} y={220 + i * 62} s={19} w={700} fill={i % 2 ? '#0A5C3F' : '#123528'} anchor="end">{['−25.00', '+100.00', '−1.25', '+137.04'][i]}</T>
          </g>
        ))}
      </Card>
      <Chip x={300} y={492} label="Every move, clear" dot="#0066D6" />
    </Frame>
  ),
  '12-bulk': () => (
    <Frame bg="#dfe7f1">
      <circle cx="215" cy="280" r="58" fill="#0a0a0a" /><Ring cx={215} cy={280} r={24} stroke="#fff" w={9} />
      {[150, 240, 330, 420].map((y, i) => (
        <g key={y}>
          <path className="sig-flow" d={`M280 280 C 400 280, 460 ${y}, 545 ${y}`} fill="none" stroke="#0066D6" strokeWidth="3" strokeDasharray="8 10" />
          <g className="sig-float-b" style={{ animationDelay: `${i * 0.3}s` }}>
            <rect x="545" y={y - 34} width="170" height="68" rx="20" fill="#fff" stroke="rgba(0,0,0,.06)" />
            <circle cx="582" cy={y} r="13" fill="#0E7A52" />
            <T x={608} y={y + 7} s={19} w={700}>Wallet {i + 1}</T>
          </g>
        </g>
      ))}
      <Chip x={270} y={492} label="One flow, many recipients" dot="#0066D6" />
    </Frame>
  ),
  '13-brand': () => (
    <Frame bg="#eef2fb">
      <circle cx="400" cy="265" r="150" fill="none" stroke="rgba(0,0,219,.16)" strokeWidth="2" strokeDasharray="5 11" className="sig-spin-slow" style={{ transformOrigin: '400px 265px' }} />
      <Ring cx={400} cy={265} r={92} w={34} cls="sig-brand-ring" />
      {[0, 90, 180, 270].map((a) => (
        <circle key={a} className="sig-pulse" cx={400 + 150 * Math.cos(a * Math.PI / 180)} cy={265 + 150 * Math.sin(a * Math.PI / 180)} r="10" fill="#0E7A52" />
      ))}
      <T x={400} y={478} s={30} w={800} anchor="middle">OCT</T>
    </Frame>
  ),
};

export default function SignatureMotion({
  file, alt, className = '',
}: { file: string; alt: string; eager?: boolean; className?: string }) {
  const key = file.replace(/\.svg$/, '');
  const ref = useRef<HTMLSpanElement>(null);
  const [off, setOff] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setOff(!e.isIntersecting), { threshold: 0.05 });
    io.observe(el); return () => io.disconnect();
  }, []);
  const Scene = SCENES[key] ?? SCENES['01-balances'];
  return (
    <span ref={ref} className={`sig-motion ${off ? 'is-offscreen' : ''} ${className}`} role="img" aria-label={alt}>
      <svg viewBox="0 0 800 560" width="800" height="560" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="sigBlue" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#1B9BF0" /><stop offset=".58" stopColor="#0066D6" /><stop offset="1" stopColor="#004FA8" />
          </linearGradient>
          <linearGradient id="sigGreen" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#0E9A6C" /><stop offset=".58" stopColor="#046A4A" /><stop offset="1" stopColor="#033D2A" />
          </linearGradient>
        </defs>
        <Scene />
      </svg>
    </span>
  );
}
