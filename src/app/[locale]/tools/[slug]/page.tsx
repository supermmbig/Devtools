import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTool, tools } from "@/lib/registry";
import { isLocale, locales, ui } from "@/lib/i18n";
import ToolLoader from "@/components/ToolLoader";

type P = { params: { locale: string; slug: string } };

export function generateStaticParams() {
  return locales.flatMap((locale) => tools.map((t) => ({ locale, slug: t.slug })));
}

export function generateMetadata({ params }: P): Metadata {
  const tool = getTool(params.slug);
  if (!tool || !isLocale(params.locale)) return {};
  const { title, desc } = tool.text[params.locale];
  return { title: `${title} | ${ui[params.locale].siteTitle}`, description: desc };
}

export default function ToolPage({ params }: P) {
  const tool = getTool(params.slug);
  if (!tool || !isLocale(params.locale)) notFound();
  const { locale } = params as { locale: "en" | "th"; slug: string };
  const t = ui[locale];
  return (
    <>
      <Link href={`/${locale}`} className="text-sm text-blue-600 hover:underline">
        ← {t.back}
      </Link>
      <h1 className="mt-2 text-2xl font-bold">{tool.text[locale].title}</h1>
      <p className="mb-1 text-slate-600 dark:text-slate-400">{tool.text[locale].desc}</p>
      <p className="mb-6 text-xs text-slate-500">🔒 {t.privacy}</p>
      <ToolLoader slug={tool.slug} />
    </>
  );
}
