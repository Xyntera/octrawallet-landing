'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import { Download, Github, Menu, X, BookOpen, PenLine, Clock, Hammer, ArrowLeftRight, ShieldCheck, CircleHelp } from 'lucide-react';

export default function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const nav = document.getElementById('navLinks');
      const btn = document.getElementById('menuBtn');
      if (open && nav && btn && !nav.contains(e.target as Node) && !btn.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('click', handler);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        setOpen(false);
        document.getElementById('menuBtn')?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', handler);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <nav className={`topbar${scrolled ? ' scrolled' : ''}`} aria-label="Main navigation">
      <Link className="brand" href="/" aria-label="Octra Wallet home">
        <Image src="/assets/owl-logo.png" alt="" className="brand-mark" width={34} height={34} />
        <span>Octra Wallet</span>
      </Link>

      <div className={`nav-links${open ? ' open' : ''}`} id="navLinks">
        <span className="nav-group">Product</span>
        <Link href="/studio" aria-current={pathname === '/studio' ? 'page' : undefined} onClick={() => setOpen(false)}>
          <Hammer className="icon-sm" aria-hidden="true" />
          Studio
        </Link>
        <Link href="/bridge" aria-current={pathname === '/bridge' ? 'page' : undefined} onClick={() => setOpen(false)}>
          <ArrowLeftRight className="icon-sm" aria-hidden="true" />
          Bridge
        </Link>
        <span className="nav-group">Resources</span>
        <Link href="/blog" aria-current={pathname === '/blog' ? 'page' : undefined} onClick={() => setOpen(false)}>
          <PenLine className="icon-sm" aria-hidden="true" />
          Blog
        </Link>
        <Link href="/docs" aria-current={pathname === '/docs' ? 'page' : undefined} onClick={() => setOpen(false)}>
          <BookOpen className="icon-sm" aria-hidden="true" />
          Docs
        </Link>
        <Link href="/changelog" aria-current={pathname === '/changelog' ? 'page' : undefined} onClick={() => setOpen(false)}>
          <Clock className="icon-sm" aria-hidden="true" />
          Changelog
        </Link>
        <Link href="/faq" aria-current={pathname === '/faq' ? 'page' : undefined} onClick={() => setOpen(false)}>
          <CircleHelp className="icon-sm" aria-hidden="true" />
          FAQ
        </Link>
        <span className="nav-group">Community</span>
        <a href="https://x.com/octrawallet" target="_blank" rel="noreferrer noopener" onClick={() => setOpen(false)}><ShieldCheck className="icon-sm" aria-hidden="true" />X (Twitter)</a>
        <a href="https://github.com/Xyntera/Octra-Wallet" target="_blank" rel="noreferrer noopener" onClick={() => setOpen(false)}>
          <Github className="icon-sm" aria-hidden="true" />
          GitHub
        </a>
      </div>

      <a
        className="nav-cta"
        href="https://github.com/Xyntera/Octra-Wallet/releases/download/v1.4.1/Octra-Wallet-v1.4.1-android.apk"
        target="_blank"
        rel="noreferrer noopener"
        onClick={() => setOpen(false)}
      >
        <Download className="icon-sm" aria-hidden="true" />
        Download APK
      </a>
      <span className="nav-caption" aria-hidden="true">v1.4.1 · Android &amp; desktop</span>

      <button
        id="menuBtn"
        className="menu-button"
        type="button"
        onClick={() => setOpen(v => !v)}
        aria-label="Toggle navigation"
        aria-expanded={open}
        aria-controls="navLinks"
      >
        {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
      </button>
    </nav>
  );
}
