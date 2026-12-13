import {
  LuArrowRight,
  LuBookOpenText,
  LuBriefcaseBusiness,
  LuGraduationCap,
  LuLightbulb,
  LuMicroscope,
  LuSparkles,
} from 'react-icons/lu';
import { useNavigate } from 'react-router';

import { Button } from '@/Components/ui/button';

const categoryIcons = {
  Fiction: LuSparkles,
  Technology: LuBookOpenText,
  Business: LuBriefcaseBusiness,
  Science: LuMicroscope,
  Education: LuGraduationCap,
  'Self Development': LuLightbulb,
};

const categoryStyles = [
  { tile: 'bg-amber-100 text-amber-800', glow: 'bg-amber-200/50' },
  { tile: 'bg-sky-100 text-sky-800', glow: 'bg-sky-200/50' },
  { tile: 'bg-violet-100 text-violet-800', glow: 'bg-violet-200/50' },
  { tile: 'bg-emerald-100 text-emerald-800', glow: 'bg-emerald-200/50' },
  { tile: 'bg-rose-100 text-rose-800', glow: 'bg-rose-200/50' },
  { tile: 'bg-orange-100 text-orange-800', glow: 'bg-orange-200/50' },
];

function CategoryCard({ category, index, onSelect }) {
  const Icon = categoryIcons[category.name] || LuBookOpenText;
  const style = categoryStyles[index % categoryStyles.length];

  return (
    <button
      type="button"
      onClick={() => onSelect(category.slug)}
      className="group relative flex min-h-48 flex-col overflow-hidden rounded-[26px] border border-slate-200/80 bg-white p-5 text-left shadow-[0_8px_24px_rgba(15,23,42,0.04)] transition duration-300 hover:-translate-y-1 hover:border-amber-200 hover:shadow-[0_20px_40px_rgba(15,23,42,0.09)] sm:p-6"
    >
      <div className={`absolute -right-10 -top-12 h-36 w-36 rounded-full blur-2xl transition duration-500 group-hover:scale-125 ${style.glow}`} />
      <div className="relative flex w-full items-start justify-between gap-4">
        <span className={`flex h-14 w-14 items-center justify-center rounded-2xl shadow-sm transition duration-300 group-hover:rotate-3 group-hover:scale-110 ${style.tile}`}>
          <Icon className="h-7 w-7" aria-hidden="true" />
        </span>
        <span className="rounded-full border border-slate-100 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600">
          {category.count} {category.count === 1 ? 'book' : 'books'}
        </span>
      </div>
      <span className="relative mt-6 text-lg font-bold text-slate-900 transition-colors group-hover:text-amber-800">
        {category.name}
      </span>
      <span className="relative mt-2 line-clamp-2 text-sm leading-6 text-slate-500">
        {category.description}
      </span>
      <span className="relative mt-auto inline-flex items-center gap-2 pt-5 text-sm font-semibold text-amber-800">
        Explore category
        <LuArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" aria-hidden="true" />
      </span>
    </button>
  );
}

function CategorySkeleton() {
  return (
    <div className="min-h-48 animate-pulse rounded-[26px] border border-slate-100 bg-white p-6">
      <div className="h-14 w-14 rounded-2xl bg-amber-100" />
      <div className="mt-6 h-5 w-2/3 rounded bg-slate-100" />
      <div className="mt-3 h-4 w-full rounded bg-slate-100" />
      <div className="mt-2 h-4 w-4/5 rounded bg-slate-100" />
    </div>
  );
}

export default function CategoriesSection({
  categories,
  loading = false,
  error = '',
  showViewAll = true,
}) {
  const navigate = useNavigate();

  return (
    <section className="relative isolate overflow-hidden bg-[linear-gradient(180deg,#fffaf2_0%,#ffffff_48%,#fffdf9_100%)] py-16 sm:py-20">
      <div className="pointer-events-none absolute -left-28 top-16 h-72 w-72 rounded-full bg-amber-100/70 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-orange-100/60 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-9 flex flex-col justify-between gap-5 sm:mb-11 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-white/80 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-amber-800 shadow-sm">
              <LuSparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Reader favorites
            </p>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Explore our top categories
            </h2>
            <p className="mt-3 max-w-xl text-base leading-7 text-slate-600">
              The most-loved shelves in our store, with something new to discover in every category.
            </p>
          </div>
          {showViewAll && (
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/categories')}
              className="category-border-run h-11 gap-2 rounded-full px-5 text-amber-900 shadow-sm"
            >
              View all categories
              <LuArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
        </div>

        {error ? (
          <p className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800" role="alert">
            {error}
          </p>
        ) : loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => <CategorySkeleton key={index} />)}
          </div>
        ) : categories.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category, index) => (
              <CategoryCard
                key={category.slug}
                category={category}
                index={index}
                onSelect={(slug) => navigate(`/books?category=${encodeURIComponent(slug)}`)}
              />
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-slate-600">
            Categories will appear here when books are available.
          </p>
        )}
      </div>
    </section>
  );
}
