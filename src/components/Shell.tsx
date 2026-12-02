"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, ui, type Locale } from "@/lib/i18n";
import { categories, getTool, tools } from "@/lib/registry";
import ThemeToggle from "./ThemeToggle";

export default function Shell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const pathname = usePathname() ?? `/${locale}`;
  const rest = pathname.replace(/^\/[a-z]{2}(?=\/|$)/, "");
  const slug = rest.startsWith("/tools/") ? rest.split("/")[2] : "";
  const current = slug ? getTool(slug) : undefined;
  const t = ui[locale];
  const [open, setOpen] = useState(true);
  const [closed, setClosed] = useState<Record<string, boolean>>({});

  return (
    <div className="flex h-screen">
      <aside
        className={`${open ? "w-64" : "w-0 border-r-0"} shrink-0 overflow-hidden border-r border-slate-200 bg-white transition-all dark:border-slate-800 dark:bg-slate-950`}
      >
        <div className="flex h-full w-64 flex-col">
          <div className="flex h-[52px] items-center justify-between border-b border-slate-200 px-3 dark:border-slate-800">
            <Link href={`/${locale}`} className="flex items-center gap-2 text-sm font-semibold">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white">🛠</span>
              DevTools
            </Link>
            <button className="text-slate-500" onClick={() => setOpen(false)} aria-label="Collapse sidebar">‹</button>
          </div>
          <nav className="flex-1 overflow-y-auto p-3 text-sm">
            <NavLink href={`/${locale}`} active={!current} icon="⌂" label="Home" />
            {categories.map((cat) => (
              <div key={cat} className="mt-3">
                <button
                  className="flex w-full items-center justify-between px-2 py-1.5 text-xs font-medium uppercase tracking-wide text-slate-500 first:text-blue-600"
                  onClick={() => setClosed({ ...closed, [cat]: !closed[cat] })}
                >
                  <span className={cat === "data" ? "text-blue-600" : ""}>{t[`cat.${cat}`]}</span>
                  <span className={`transition ${closed[cat] ? "-rotate-90" : ""}`}>⌄</span>
                </button>
                {!closed[cat] &&
                  tools.filter((x) => x.category === cat).map((tool) => (
                    <NavLink
                      key={tool.slug}
                      href={`/${locale}/tools/${tool.slug}`}
                      active={tool.slug === slug}
                      icon={tool.icon}
                      label={tool.text[locale].title}
                    />
                  ))}
              </div>
            ))}
          </nav>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col bg-slate-50 dark:bg-slate-900">
        <header className="flex h-[52px] shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 dark:border-slate-800 dark:bg-slate-950">
          <div className="flex items-center gap-3 text-sm">
            {!open && <button className="text-slate-500" onClick={() => setOpen(true)} aria-label="Open sidebar">☰</button>}
            <Link href={`/${locale}`} className="font-medium">Tools</Link>
            {current && <><span className="text-slate-400">/</span><span className="text-slate-600 dark:text-slate-300">{current.slug[0].toUpperCase() + current.slug.slice(1)}</span></>}
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-full border border-slate-200 p-0.5 text-xs font-semibold dark:border-slate-700">
              {locales.map((l) => (
                <Link
                  key={l}
                  href={`/${l}${rest}`}
                  className={`rounded-full px-3 py-1 uppercase ${l === locale ? "bg-blue-600 text-white" : "text-slate-500"}`}
                >
                  {l}
                </Link>
              ))}
            </div>
            <ThemeToggle />
          </div>
        </header>
        <main className="flex-1 overflow-y-auto px-6 py-6">{children}</main>
      </div>
    </div>
  );
}

function NavLink({ href, active, icon, label }: { href: string; active: boolean; icon: string; label: string }) {
  return (
    <Link
      href={href}
      className={`mt-0.5 flex items-center gap-3 rounded-lg px-3 py-2 ${
        active ? "bg-blue-600 font-semibold text-white" : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
      }`}
    >
      <span className="w-6 shrink-0 text-center font-mono text-[10px]">{icon}</span>
      <span className="truncate">{label}</span>
    </Link>
  );
}
