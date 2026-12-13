import { useEffect, useState } from 'react';
import { FiBookOpen, FiUser } from 'react-icons/fi';

import PageHeader from '@/Components/PageHeader';
import { fetchAuthors } from '@/data/authors';

function AuthorCard({ author }) {
  const [imageFailed, setImageFailed] = useState(false);
  const initials = author.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  return (
    <article className="group overflow-hidden rounded-[28px] border border-amber-100/80 bg-white shadow-[0_12px_35px_rgba(15,23,42,0.05)] transition duration-300 hover:-translate-y-1 hover:border-amber-200 hover:shadow-[0_20px_45px_rgba(15,23,42,0.1)]">
      <div className="relative flex h-64 items-center justify-center overflow-hidden bg-gradient-to-br from-amber-100 via-orange-50 to-rose-50">
        <div className="absolute -left-8 -top-10 h-40 w-40 rounded-full bg-white/40 blur-2xl" />
        <div className="absolute -bottom-16 -right-8 h-48 w-48 rounded-full bg-orange-200/50 blur-2xl" />
        {author.imageUrl && !imageFailed ? (
          <img
            src={author.imageUrl}
            alt={author.name}
            onError={() => setImageFailed(true)}
            width={176}
            height={176}
            loading="lazy"
            decoding="async"
            className="relative h-40 w-40 rounded-full border-[6px] border-white object-cover shadow-xl ring-1 ring-amber-200/70 transition duration-500 group-hover:scale-105 sm:h-44 sm:w-44"
          />
        ) : (
          <div className="relative flex h-40 w-40 items-center justify-center rounded-full border-[6px] border-white/80 bg-gradient-to-br from-amber-400 to-orange-500 text-4xl font-bold text-white shadow-xl ring-1 ring-amber-200/70 sm:h-44 sm:w-44">
            {initials || <FiUser aria-hidden="true" />}
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/25 to-transparent" />
      </div>

      <div className="p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-700">Meet the author</p>
            <h2 className="mt-2 text-xl font-bold tracking-tight text-slate-900">{author.name}</h2>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 ring-1 ring-amber-100">
            <FiBookOpen aria-hidden="true" />
            {author.bookCount} {author.bookCount === 1 ? 'book' : 'books'}
          </span>
        </div>
        <p className="mt-4 whitespace-pre-line border-t border-slate-100 pt-4 text-sm leading-6 text-slate-600">
          {author.biography || 'Biography coming soon.'}
        </p>
      </div>
    </article>
  );
}

export default function AuthorsPage() {
  const [authors, setAuthors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    fetchAuthors()
      .then((loadedAuthors) => {
        if (active) setAuthors(loadedAuthors);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Could not load authors.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <main>
      <PageHeader
        title="Our Authors"
        description="Get to know the writers behind the stories, ideas, and knowledge on our shelves."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Authors' },
        ]}
        icon={FiUser}
      />
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {loading && (
          <p className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-600">Loading authors…</p>
        )}
        {error && (
          <p className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800" role="alert">
            {error}
          </p>
        )}
        {!loading && !error && authors.length === 0 && (
          <div className="rounded-3xl border border-dashed border-amber-200 bg-amber-50/60 px-6 py-16 text-center">
            <FiUser className="mx-auto h-10 w-10 text-amber-600" aria-hidden="true" />
            <h2 className="mt-4 text-xl font-semibold text-slate-900">Authors coming soon</h2>
            <p className="mt-2 text-slate-600">There are no author profiles to show yet.</p>
          </div>
        )}
        {!loading && !error && authors.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-3">
            {authors.map((author) => <AuthorCard key={author.id} author={author} />)}
          </div>
        )}
      </section>
    </main>
  );
}
