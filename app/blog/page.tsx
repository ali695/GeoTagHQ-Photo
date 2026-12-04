import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BookOpen } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { BLOG_POSTS } from '@/lib/content/blog';
import { FOUNDER, OG_IMAGE, SITE_URL } from '@/lib/site';

const TITLE = 'PinPixl Blog – Photo Privacy, Metadata and AI Guides';
const DESC =
  'Practical guides on photo location data, EXIF metadata, AI image geolocation, Content Credentials and getting images ready for upload, written by SEO specialist Ali Haider.';
const URL = `${SITE_URL}/blog`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESC, url: URL, type: 'website', siteName: 'PinPixl', locale: 'en_US', images: [OG_IMAGE] },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESC, images: [OG_IMAGE.url] },
};

const fmt = (d: string) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

export default function BlogIndex() {
  const posts = [...BLOG_POSTS].sort((a, b) => b.published.localeCompare(a.published));
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Blog',
        '@id': `${URL}#blog`,
        url: URL,
        name: TITLE,
        description: DESC,
        inLanguage: 'en',
        publisher: { '@id': `${SITE_URL}/#organization` },
        blogPost: posts.map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: `${URL}/${p.slug}`, datePublished: p.published })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'PinPixl', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: URL },
        ],
      },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col bg-white font-sans text-slate-900">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Header lang="en" />
      <main className="flex-1">
        <section className="relative bg-slate-950 text-white">
          <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -top-40 start-[-10%] h-[30rem] w-[30rem] rounded-full bg-blue-600/35 blur-[120px]" />
            <div className="absolute top-10 end-[-12%] h-[28rem] w-[28rem] rounded-full bg-violet-600/30 blur-[120px]" />
          </div>
          <div className="relative mx-auto max-w-3xl px-4 pb-20 pt-12 text-center sm:px-6 md:pb-24 md:pt-16">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-sm font-medium text-slate-200">
              <BookOpen className="h-4 w-4 text-emerald-400" aria-hidden /> Guides and explainers
            </p>
            <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl">The PinPixl Blog</h1>
            <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-slate-300">
              Clear answers about photo location data, metadata, AI and images, so you know what your photos reveal and how to fix it.
            </p>
          </div>
        </section>

        <section className="relative z-10 mx-auto -mt-10 max-w-5xl px-4 pb-20 sm:px-6">
          <ul className="grid gap-6 md:grid-cols-2">
            {posts.map((p) => (
              <li key={p.slug}>
                <Link href={`/blog/${p.slug}`} className="group flex h-full flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-blue-900/10">
                  <span className="mb-3 inline-flex w-fit rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-blue-700">{p.category}</span>
                  <h2 className="text-xl font-extrabold leading-snug tracking-tight text-slate-950 group-hover:text-blue-700">{p.title}</h2>
                  <p className="mt-3 flex-1 text-[15px] leading-relaxed text-slate-600">{p.description}</p>
                  <span className="mt-5 flex items-center justify-between text-sm text-slate-500">
                    <time dateTime={p.published}>{fmt(p.published)}</time>
                    <span className="inline-flex items-center gap-1 font-semibold text-blue-700">Read <ArrowRight className="h-4 w-4" aria-hidden /></span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-10 text-center text-sm text-slate-500">
            Written by <Link href="/about" className="font-semibold text-slate-700 hover:text-blue-700">{FOUNDER.name}</Link>, SEO specialist and builder of PinPixl.
          </p>
        </section>
      </main>
      <Footer lang="en" />
    </div>
  );
}
