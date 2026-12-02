import Link from "next/link";
import { categories, tools } from "@/lib/registry";
import { ui, type Locale } from "@/lib/i18n";

export default function Home({ params }: { params: { locale: Locale } }) {
  const { locale } = params;
  const t = ui[locale];
  return (
    <>
      <h1 className="text-3xl font-bold">{t.siteTitle}</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">{t.siteDesc}</p>
      {categories.map((cat) => (
        <section key={cat} className="mt-8">
          <h2 className="mb-3 text-xl font-semibold">{t[`cat.${cat}`]}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {tools
              .filter((x) => x.category === cat)
              .map((tool) => (
                <Link
                  key={tool.slug}
                  href={`/${locale}/tools/${tool.slug}`}
                  className="flex gap-3 rounded-lg border border-slate-200 p-4 transition hover:border-blue-500 hover:shadow dark:border-slate-800"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-blue-50 font-mono text-xs font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                    {tool.icon}
                  </span>
                  <span>
                    <h3 className="font-semibold">{tool.text[locale].title}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">{tool.text[locale].desc}</p>
                  </span>
                </Link>
              ))}
          </div>
        </section>
      ))}
    </>
  );
}
