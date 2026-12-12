/**
 * Official OCT token mark, reconstructed faithfully from
 * octra.org/assets/logo.svg: blue ring, stroke #0000DB,
 * r=21 / stroke-width=8 on a 50x50 viewBox. Geometry and
 * colour unchanged; scalable vector, crisp at any size.
 */
export default function OctLogo({ size = 20, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 50 50" fill="none"
      className={`oct-logo ${className}`} aria-hidden="true">
      <circle cx="25" cy="25" r="21" stroke="#0000DB" strokeWidth="8" />
    </svg>
  );
}
