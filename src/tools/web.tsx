"use client";

import { useMemo, useState } from "react";
import { marked } from "marked";
import DOMPurify from "dompurify";
import { minifyCss, minifyHtml } from "@/lib/convert";
import { Converter, CopyButton, Panel } from "@/components/ui";
import { useT } from "@/components/LocaleProvider";

async function pretty(code: string, parser: "html" | "css", tabWidth: number) {
  const prettier = await import("prettier/standalone");
  const plugin = parser === "html"
    ? await import("prettier/plugins/html")
    : await import("prettier/plugins/postcss");
  return prettier.format(code, { parser, plugins: [plugin as never], tabWidth });
}

const indentOpt = { key: "indent", label: "Indent", choices: [["2", "2 spaces"], ["4", "4 spaces"]] as [string, string][] };

export function HtmlPretty() {
  return (
    <Converter
      sample="<div><h1>Hello</h1><p>สวัสดี <b>world</b></p><ul><li>a</li><li>b</li></ul></div>"
      options={[indentOpt]}
      run={(i, o) => pretty(i, "html", Number(o.indent))}
    />
  );
}

export function HtmlMinify() {
  return <Converter sample={"<div>\n  <p>  Hello   world </p>\n  <!-- comment -->\n</div>"} run={(i) => minifyHtml(i)} />;
}

export function Css() {
  return (
    <Converter
      sample="body{margin:0;padding:0}a:hover{color:red;text-decoration:underline}"
      options={[
        { key: "mode", label: "Mode", choices: [["format", "Format"], ["min", "Minify"]] },
        indentOpt,
      ]}
      run={(i, o) => (o.mode === "min" ? minifyCss(i) : pretty(i, "css", Number(o.indent)))}
    />
  );
}

export function MarkdownPreview() {
  const { t } = useT();
  const [md, setMd] = useState("# Hello\n\nWrite **Markdown** here.\n\n- item 1\n- item 2\n");
  const html = useMemo(() => DOMPurify.sanitize(marked.parse(md, { async: false }) as string), [md]);
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Panel label="Markdown" actions={<button className="btn" onClick={() => setMd("")}>{t("clear")}</button>}>
        <textarea className="field h-96" spellCheck={false} value={md} onChange={(e) => setMd(e.target.value)} />
      </Panel>
      <Panel label="Preview" actions={<CopyButton text={html} />}>
        <div
          className="h-96 overflow-auto rounded-md border border-slate-300 p-3 text-sm [&_a]:text-blue-600 [&_code]:rounded [&_code]:bg-slate-100 [&_code]:px-1 [&_code]:dark:bg-slate-800 [&_h1]:mb-2 [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-bold [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mb-2 [&_pre]:overflow-auto [&_pre]:rounded [&_pre]:bg-slate-100 [&_pre]:p-2 [&_pre]:dark:bg-slate-800 [&_ul]:list-disc [&_ul]:pl-6 dark:border-slate-700"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </Panel>
    </div>
  );
}
