'use client';
import { useRef } from 'react';
import { Download, Smartphone, Monitor, X } from 'lucide-react';

/* Download picker dialog — idea from the supplied landing pack,
   native <dialog>, inbuilt. Nav APK stays 1-tap. */
const ITEMS = [
  { label: 'Android APK', sub: 'v1.4.1 · Android 6.0+', url: 'https://github.com/Xyntera/Octra-Wallet/releases/download/v1.4.1/Octra-Wallet-v1.4.1-android.apk', Icon: Smartphone },
  { label: 'Windows', sub: 'v1.4.1 · x64 installer', url: 'https://github.com/Xyntera/Octra-Wallet/releases/download/v1.4.1/Octra-Wallet-v1.4.1-windows-x64-Setup.exe', Icon: Monitor },
  { label: 'macOS', sub: 'v1.4.1 · Apple silicon', url: 'https://github.com/Xyntera/Octra-Wallet/releases/download/v1.4.1/Octra-Wallet-v1.4.1-macos-arm64.dmg', Icon: Monitor },
  { label: 'Linux', sub: 'v1.4.1 · .deb package', url: 'https://github.com/Xyntera/Octra-Wallet/releases/download/v1.4.1/Octra-Wallet-v1.4.1-linux-x64.deb', Icon: Monitor },
];

export default function DownloadPicker() {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className="ph-cta ph-cta--outline" onClick={() => ref.current?.showModal()}>
        <Download aria-hidden="true" /> All downloads
      </button>
      <dialog ref={ref} className="dl-dialog" aria-labelledby="dl-dialog-title">
        <button type="button" className="dl-close" aria-label="Close downloads" onClick={() => ref.current?.close()}>
          <X aria-hidden="true" />
        </button>
        <h2 id="dl-dialog-title">Get Octra Wallet</h2>
        <p>Free and open source. Every build comes from public CI on GitHub.</p>
        <div className="dl-list">
          {ITEMS.map(({ label, sub, url, Icon }) => (
            <a key={label} href={url} target="_blank" rel="noreferrer noopener">
              <Icon aria-hidden="true" />
              <span>{label}</span>
              <small>{sub}</small>
            </a>
          ))}
        </div>
      </dialog>
    </>
  );
}
