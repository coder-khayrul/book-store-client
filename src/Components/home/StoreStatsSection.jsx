import { useEffect, useState } from 'react';
import { FiBookOpen, FiGrid, FiUsers, FiUser } from 'react-icons/fi';

import { fetchStoreStats } from '@/data/stats';

const statsDisplay = [
  {
    key: 'bookCount',
    label: 'Books in collection',
    detail: 'Stories and ideas for every kind of reader.',
    icon: FiBookOpen,
  },
  {
    key: 'authorCount',
    label: 'Authors',
    detail: 'Writers bringing knowledge and imagination to life.',
    icon: FiUser,
  },
  {
    key: 'categoryCount',
    label: 'Categories',
    detail: 'Different paths to your next great read.',
    icon: FiGrid,
  },
  {
    key: 'customerCount',
    label: 'Customers',
    detail: 'Readers who have joined our community.',
    icon: FiUsers,
  },
];

function CountUp({ value }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime;
    let frameId;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const animate = (timestamp) => {
      if (prefersReducedMotion) {
        setCount(value);
        return;
      }

      if (startTime === undefined) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / 1600, 1);
      const easedProgress = 1 - ((1 - progress) ** 3);
      setCount(Math.floor(value * easedProgress));

      if (progress < 1) frameId = window.requestAnimationFrame(animate);
    };

    frameId = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(frameId);
  }, [value]);

  return <>{new Intl.NumberFormat().format(count)}</>;
}

export default function StoreStatsSection() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    fetchStoreStats()
      .then((loadedStats) => {
        if (active) setStats(loadedStats);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Could not load store statistics.');
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="store-stats-section relative isolate overflow-hidden bg-slate-950 py-16 text-white sm:py-20">
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-amber-500/20 blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-40 right-0 h-[28rem] w-[28rem] rounded-full bg-orange-500/15 blur-[110px]" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col gap-4 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-amber-300/25 bg-amber-300/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-amber-200">
              Our community
            </p>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              A growing world of readers
            </h2>
            <p className="mt-3 text-base leading-7 text-slate-300">
              Real numbers from our bookstore, updated straight from the catalog.
            </p>
          </div>
          <div className="hidden h-px flex-1 bg-gradient-to-r from-amber-400/50 to-transparent sm:mb-3 sm:ml-8 sm:block" />
        </div>

        {error ? (
          <p className="rounded-2xl border border-red-300/30 bg-red-950/40 p-5 text-sm text-red-100" role="alert">
            {error}
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {statsDisplay.map(({ key, label, detail, icon: Icon }, index) => (
              <article
                key={key}
                className="store-stats-card group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.055] p-5 shadow-[0_16px_45px_rgba(0,0,0,0.18)] backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-amber-300/40 hover:bg-white/[0.09] sm:p-6"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="absolute -right-10 -top-12 h-32 w-32 rounded-full bg-amber-400/10 blur-2xl transition duration-500 group-hover:scale-150 group-hover:bg-amber-400/20" />
                <div className="relative flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-amber-300/20 bg-amber-300/10 text-amber-200 transition duration-300 group-hover:rotate-3 group-hover:scale-110">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="h-2 w-2 rounded-full bg-amber-300 shadow-[0_0_16px_rgba(252,211,77,0.8)]" />
                </div>
                <p className="relative mt-6 text-4xl font-extrabold tracking-tight text-white tabular-nums sm:text-5xl">
                  {stats ? (
                    <>
                      <span aria-hidden="true">
                        <span className="mr-1 text-amber-300">+</span>
                        <CountUp value={stats[key]} />
                      </span>
                      <span className="sr-only">+{stats[key]}</span>
                    </>
                  ) : (
                    <span className="inline-block h-12 w-28 animate-pulse rounded-lg bg-white/10" aria-label="Loading count" />
                  )}
                </p>
                <h3 className="relative mt-3 text-sm font-semibold uppercase tracking-[0.14em] text-amber-100">
                  {label}
                </h3>
                <p className="relative mt-2 text-sm leading-6 text-slate-400">{detail}</p>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
