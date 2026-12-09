'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Hero loop for the homepage — a silent 20s product film
 * (public/hero/, built from the app's real UI). Decorative: the
 * headline beside it carries the message, so the video is
 * aria-hidden. Reduced-motion visitors get the poster frame
 * instead of an autoplaying video, and playback pauses whenever
 * the hero scrolls out of view.
 */
export default function HeroVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => { /* autoplay refusal is fine — poster shows */ });
        } else {
          video.pause();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(video);
    return () => io.disconnect();
  }, [reducedMotion]);

  if (reducedMotion) {
    return (
      <div className="hero-video">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/hero/poster.jpg"
          alt=""
          aria-hidden="true"
          width={1920}
          height={1080}
          loading="eager"
          decoding="async"
        />
      </div>
    );
  }

  return (
    <div className="hero-video" aria-hidden="true">
      <video
        ref={videoRef}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster="/hero/poster.jpg"
        width={1920}
        height={1080}
        tabIndex={-1}
      >
        <source src="/hero/hero-720p.webm" type="video/webm" />
        <source src="/hero/hero-1080p.mp4" type="video/mp4" />
      </video>
    </div>
  );
}
