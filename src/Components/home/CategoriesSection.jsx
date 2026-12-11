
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

export default function CategoriesSection({ categories }) {
  const navigate = useNavigate();

  return (
    <section className="bg-slate-50 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[oklch(76.9%_0.188_70.08)]">Browse by Category</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Browse by Category
          </h2>
          <p className="mt-4 text-lg text-slate-600">
            Find the perfect book from your favorite categories.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => {
            const Icon = categoryIcons[category.name] || LuBookOpenText;

            return (
              <button
                key={category.name}
                type="button"
                onClick={() => navigate(`/books?category=${encodeURIComponent(category.slug)}`)}
                className="group relative isolate overflow-hidden rounded-[28px] border border-[oklch(76.9%_0.188_70.08/0.18)] bg-[linear-gradient(145deg,oklch(99%_0.008_70.08),oklch(96.5%_0.055_70.08))] p-6 text-left shadow-[0_12px_30px_rgba(15,23,42,0.05)] transition-all duration-300 ease-out hover:-translate-y-2 hover:border-[oklch(76.9%_0.188_70.08/0.55)] hover:shadow-[0_22px_45px_oklch(76.9%_0.188_70.08/0.16)]"
              >
                <div className="absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[oklch(76.9%_0.188_70.08/0.14)] blur-2xl transition-all duration-500 group-hover:scale-125 group-hover:bg-[oklch(76.9%_0.188_70.08/0.22)]" />
                <div className="absolute -bottom-16 -left-10 h-32 w-32 rounded-full border-[20px] border-white/45 transition-transform duration-500 group-hover:-translate-y-2 group-hover:translate-x-2 group-hover:rotate-12" />

                <div className="relative z-10 flex items-start justify-between gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[oklch(76.9%_0.188_70.08)] text-white shadow-[0_10px_24px_oklch(76.9%_0.188_70.08/0.28)] transition-all duration-300 group-hover:rotate-3 group-hover:scale-110">
                    <Icon className="h-7 w-7" />
                  </div>
                  <div className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                    {category.count} Books
                  </div>
                </div>

                <h3 className="relative z-10 mt-6 text-2xl font-semibold text-slate-900 transition-colors duration-300 group-hover:text-[oklch(76.9%_0.188_70.08)]">{category.name}</h3>
                <p className="relative z-10 mt-3 text-sm leading-6 text-slate-600">{category.description}</p>

                <div className="relative z-10 mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[oklch(76.9%_0.188_70.08)]">
                  Explore now <LuArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-2" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
