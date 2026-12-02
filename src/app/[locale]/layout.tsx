import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, locales, ui } from "@/lib/i18n";
import { LocaleProvider } from "@/components/LocaleProvider";
import Shell from "@/components/Shell";
import "../globals.css";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  const l = isLocale(params.locale) ? params.locale : "en";
  return { title: ui[l].siteTitle, description: ui[l].siteDesc };
}

const themeScript = `try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`;

export default function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  if (!isLocale(params.locale)) notFound();
  const { locale } = params;
  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <LocaleProvider locale={locale}>
          <Shell locale={locale}>{children}</Shell>
        </LocaleProvider>
      </body>
    </html>
  );
}
