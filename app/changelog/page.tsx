import type { Metadata } from 'next';
import { getAllChangelog } from '@/lib/content';
import MarkdownContent from '@/components/MarkdownContent';
import { Clock } from 'lucide-react';

export const metadata: Metadata = {
  title: { absolute: 'Octra Wallet Changelog — Release Notes and Version History' },
  description: 'Every Octra Wallet release in one place: stable v1.4.1, the v1.5.0 beta line, new features and bug fixes by version.',
  alternates: { canonical: 'https://octrawallet.com/changelog' },
  openGraph: { title: 'Octra Wallet Changelog — Release Notes and Version History', description: 'Stable v1.4.1, the v1.5.0 beta line, and every earlier release by version.', url: 'https://octrawallet.com/changelog', type: 'website' },
  twitter: { card: 'summary_large_image', title: 'Octra Wallet Changelog', description: 'What changed in each Octra Wallet release, newest first.' },
};

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

export default function ChangelogPage() {
  const entries = getAllChangelog();

  return (
    <main>
      <div className="section-shell">
        <div className="page-hero reveal">
          <span className="eyebrow"><Clock className="icon-sm" aria-hidden="true" /> Changelog</span>
          <h1>Octra Wallet changelog</h1>
          <p>What changed in each release, newest first. Stable is v1.4.1; v1.5.0 builds are beta.</p>
        </div>

        {entries.length === 0 ? (
          <div className="empty-state">
            <Clock aria-hidden="true" />
            <p>No changelog entries yet.</p>
          </div>
        ) : (
          <div className="changelog-list">
            {entries.map(entry => (
              <div className="changelog-item" key={entry.version}>
                <div className="changelog-version-col">
                  <div className="version-badge">{entry.version}</div>
                  {entry.date && <div className="changelog-date">{formatDate(entry.date)}</div>}
                </div>
                <div className="changelog-content">
                  <MarkdownContent markdown={entry.markdown} className="changelog-content" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
