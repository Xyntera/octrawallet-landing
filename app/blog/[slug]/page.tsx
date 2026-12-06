import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getAllBlogPosts, getBlogPost } from '@/lib/content';
import MarkdownContent from '@/components/MarkdownContent';
import JsonLd from '@/components/JsonLd';
import { ArrowLeft, Calendar, Clock, User, ChevronRight } from 'lucide-react';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllBlogPosts().map(p => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `https://octrawallet.com/blog/${slug}` },
    openGraph: {
      title: post.title,
      description: post.description,
      type: 'article',
      publishedTime: post.date,
      modifiedTime: post.date,
      authors: [post.author],
      tags: post.tags,
      url: `https://octrawallet.com/blog/${slug}`,
    },
    twitter: { card: 'summary_large_image', title: post.title, description: post.description },
    keywords: post.tags,
  };
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();

  const posting = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.date,
    author: { '@type': 'Person', name: post.author, url: 'https://github.com/Xyntera' },
    publisher: { '@id': 'https://octrawallet.com/#org' },
    mainEntityOfPage: `https://octrawallet.com/blog/${slug}`,
    keywords: post.tags.join(', '),
    wordCount: post.markdown.split(/\s+/).length,
    inLanguage: 'en',
  };
  const crumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://octrawallet.com' },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://octrawallet.com/blog' },
      { '@type': 'ListItem', position: 3, name: post.title, item: `https://octrawallet.com/blog/${slug}` },
    ],
  };

  return (
    <main>
      <JsonLd schema={posting} />
      <JsonLd schema={crumbs} />
      <div className="section-shell">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <ChevronRight aria-hidden="true" style={{ width: 14, height: 14 }} />
          <Link href="/blog">Blog</Link>
          <ChevronRight aria-hidden="true" style={{ width: 14, height: 14 }} />
          <span>{post.title}</span>
        </nav>

        <article className="post-layout">
          <Link href="/blog" className="back-link">
            <ArrowLeft aria-hidden="true" /> Back to Blog
          </Link>

          <header className="post-header">
            <div className="post-tags">
              {post.tags.map(tag => <span className="tag" key={tag}>{tag}</span>)}
            </div>
            <h1 style={{ marginTop: '12px' }}>{post.title}</h1>
            <div className="post-meta">
              <span className="post-meta-item"><Calendar style={{ width: 14, height: 14 }} aria-hidden="true" /> {formatDate(post.date)}</span>
              <span className="post-meta-item"><Clock style={{ width: 14, height: 14 }} aria-hidden="true" /> {post.readingTime} min read</span>
              <span className="post-meta-item"><User style={{ width: 14, height: 14 }} aria-hidden="true" /> {post.author}</span>
            </div>
            {post.description && (
              <p style={{ fontSize: '1.05rem', color: 'var(--muted)', marginBottom: 0 }}>{post.description}</p>
            )}
          </header>

          <MarkdownContent markdown={post.markdown} />
        </article>
      </div>
    </main>
  );
}
