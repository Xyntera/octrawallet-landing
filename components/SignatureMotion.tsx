/**
 * Signature motion illustration — original animated SVG (native
 * SVG/CSS animation, no scripts, no external refs) with PNG poster
 * served under prefers-reduced-motion. Fixed 800x560 aspect ratio
 * reserves space: zero layout shift.
 */
export default function SignatureMotion({
  file, alt, eager = false, className = '',
}: { file: string; alt: string; eager?: boolean; className?: string }) {
  const base = file.replace(/\.svg$/, '');
  return (
    <picture className={`sig-motion ${className}`}>
      <source media="(prefers-reduced-motion: reduce)" srcSet={`/posters/${base}.png`} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/motion/${file}`} alt={alt} width={800} height={560}
        loading={eager ? 'eager' : 'lazy'} decoding="async" />
    </picture>
  );
}
