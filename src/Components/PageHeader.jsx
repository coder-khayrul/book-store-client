import { FiChevronRight } from 'react-icons/fi';
import { Link } from 'react-router';

export default function PageHeader({
  title,
  description,
  breadcrumbs = [],
  icon: Icon,
}) {
  return (
    <section className="relative isolate overflow-hidden border-b border-[oklch(76.9%_0.188_70.08/0.12)] bg-[linear-gradient(125deg,oklch(99%_0.008_70.08),oklch(97.5%_0.045_70.08))]">
      <div className="absolute right-[8%] top-1/2 h-52 w-52 -translate-y-1/2 rounded-full bg-[oklch(76.9%_0.188_70.08/0.10)] blur-3xl" />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="relative flex min-h-36 items-center justify-between gap-8">
          <div className="relative z-10 max-w-2xl">
            <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 text-sm">
              {breadcrumbs.map((item, index) => (
                <div key={`${item.label}-${index}`} className="flex items-center gap-2">
                  {index > 0 ? (
                    <FiChevronRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  ) : null}
                  {item.to ? (
                    <Link
                      to={item.to}
                      className="font-medium text-slate-500 transition-colors hover:text-[oklch(76.9%_0.188_70.08)]"
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <span className="font-semibold text-slate-900" aria-current="page">
                      {item.label}
                    </span>
                  )}
                </div>
              ))}
            </nav>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              {title}
            </h1>
            {description ? (
              <p className="mt-3 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
                {description}
              </p>
            ) : null}
          </div>

          {Icon ? (
            <div className="absolute right-0 hidden h-36 w-36 items-center justify-center text-[oklch(76.9%_0.188_70.08/0.12)] sm:flex">
              <Icon className="h-28 w-28 stroke-[1.15]" aria-hidden="true" />
              <div className="absolute inset-5 rounded-full border border-[oklch(76.9%_0.188_70.08/0.12)]" />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
