"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import { format as formatSql } from "sql-formatter";
import cronstrue from "cronstrue";
import { CronExpressionParser } from "cron-parser";
import { colorFormats } from "@/lib/color";
import { convertBase, dateToTimestamp, timestampToDate, uuidv4 } from "@/lib/convert";
import { Converter, CopyButton, ErrorBox, Panel, Row, Select } from "@/components/ui";
import { useT } from "@/components/LocaleProvider";

const DIALECTS: [string, string][] = [
  ["sql", "Standard SQL"], ["mysql", "MySQL"], ["postgresql", "PostgreSQL"], ["sqlite", "SQLite"],
  ["transactsql", "T-SQL"], ["plsql", "PL/SQL"], ["bigquery", "BigQuery"],
];

export function Sql() {
  return (
    <Converter
      sample="select u.id,u.name,count(o.id) as orders from users u left join orders o on o.user_id=u.id where u.active=1 group by u.id order by orders desc"
      options={[
        { key: "dialect", label: "Dialect", choices: DIALECTS },
        { key: "mode", label: "Mode", choices: [["format", "Format"], ["min", "Minify"]] },
        { key: "case", label: "Keywords", choices: [["upper", "UPPER"], ["lower", "lower"], ["preserve", "Preserve"]] },
      ]}
      run={(i, o) => {
        const formatted = formatSql(i, { language: o.dialect as "sql", keywordCase: o.case as "upper" });
        return o.mode === "min" ? formatted.replace(/\s+/g, " ").trim() : formatted;
      }}
    />
  );
}

export function Regex() {
  const [pattern, setPattern] = useState("(\\w+)@(\\w+\\.\\w+)");
  const [flags, setFlags] = useState("g");
  const [text, setText] = useState("mail ada@example.com or linus@kernel.org");
  const { matches, error } = useMemo(() => {
    try {
      if (!pattern) return { matches: [], error: "" };
      const f = flags.includes("g") ? flags : flags + "g";
      return { matches: Array.from(text.matchAll(new RegExp(pattern, f))), error: "" };
    } catch (e) {
      return { matches: [], error: e instanceof Error ? e.message : String(e) };
    }
  }, [pattern, flags, text]);

  const pieces: { s: string; hit: boolean }[] = [];
  let last = 0;
  for (const m of matches) {
    if (m[0] === "") continue;
    const at = m.index ?? 0;
    pieces.push({ s: text.slice(last, at), hit: false }, { s: m[0], hit: true });
    last = at + m[0].length;
  }
  pieces.push({ s: text.slice(last), hit: false });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        <input className="field" aria-label="Pattern" value={pattern} onChange={(e) => setPattern(e.target.value)} />
        <input className="field !w-28" aria-label="Flags" value={flags} onChange={(e) => setFlags(e.target.value.replace(/[^dgimsuy]/g, ""))} />
      </div>
      <ErrorBox message={error} />
      <textarea className="field h-40" value={text} onChange={(e) => setText(e.target.value)} />
      <pre className="field whitespace-pre-wrap">
        {pieces.map((p, i) => (
          <Fragment key={i}>
            {p.hit ? <mark className="bg-yellow-300 text-black">{p.s}</mark> : p.s}
          </Fragment>
        ))}
      </pre>
      <p className="text-sm font-semibold">{matches.length} match(es)</p>
      <ul className="flex flex-col gap-1 text-sm">
        {matches.map((m, i) => (
          <li key={i} className="font-mono">
            #{i + 1} @{m.index}: {JSON.stringify(m[0])}
            {m.slice(1).map((g, j) => <span key={j} className="ml-2 text-slate-500">${j + 1}={JSON.stringify(g)}</span>)}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Color() {
  const [value, setValue] = useState("#0d9488");
  let res: ReturnType<typeof colorFormats> | null = null;
  let error = "";
  try { res = colorFormats(value); } catch (e) { error = e instanceof Error ? e.message : String(e); }
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <input className="field" value={value} onChange={(e) => setValue(e.target.value)} placeholder="#0d9488, rgb(...), hsl(...), oklch(...)" />
        <input type="color" aria-label="Pick color" value={res?.hex ?? "#000000"} onChange={(e) => setValue(e.target.value)} className="h-10 w-14 cursor-pointer" />
      </div>
      <ErrorBox message={error} />
      {res && (
        <>
          <div className="h-16 rounded-md border border-slate-300" style={{ background: res.hex }} />
          <Row label="HEX" value={res.hex} />
          <Row label="RGB" value={res.rgbStr} />
          <Row label="HSL" value={res.hslStr} />
          <Row label="OKLCH" value={res.oklchStr} />
        </>
      )}
    </div>
  );
}

export function Uuid() {
  const { t } = useT();
  const [count, setCount] = useState(5);
  const [ids, setIds] = useState<string[]>([]);
  const [upper, setUpper] = useState(false);
  const gen = () => setIds(Array.from({ length: count }, uuidv4));
  useEffect(gen, []); // eslint-disable-line react-hooks/exhaustive-deps
  const text = ids.map((i) => (upper ? i.toUpperCase() : i)).join("\n");
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm">
          {t("count")}
          <input type="number" min={1} max={1000} className="field !w-24" value={count}
            onChange={(e) => setCount(Math.min(1000, Math.max(1, Number(e.target.value) || 1)))} />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} /> UPPERCASE
        </label>
        <button className="btn btn-primary" onClick={gen}>{t("generate")}</button>
      </div>
      <Panel label="UUID v4" actions={<CopyButton text={text} />}>
        <textarea className="field h-64" readOnly value={text} />
      </Panel>
    </div>
  );
}

export function Timestamp() {
  const { t } = useT();
  const [ts, setTs] = useState("");
  const [unit, setUnit] = useState<"s" | "ms">("s");
  const [date, setDate] = useState("");
  let a: ReturnType<typeof timestampToDate> | null = null;
  let b: ReturnType<typeof dateToTimestamp> | null = null;
  let e1 = "", e2 = "";
  if (ts.trim()) try { a = timestampToDate(ts, unit); } catch (e) { e1 = (e as Error).message; }
  if (date.trim()) try { b = dateToTimestamp(date); } catch (e) { e2 = (e as Error).message; }
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="flex flex-col gap-3">
        <Panel label="Timestamp → Date" actions={<button className="btn" onClick={() => { setTs(String(unit === "s" ? Math.floor(Date.now() / 1000) : Date.now())); }}>{t("now")}</button>}>
          <input className="field" value={ts} onChange={(e) => setTs(e.target.value)} placeholder="1700000000" />
        </Panel>
        <Select label="Unit" value={unit} onChange={(v) => setUnit(v as "s" | "ms")} choices={[["s", "Seconds"], ["ms", "Milliseconds"]]} />
        <ErrorBox message={e1} />
        {a && (<><Row label="ISO 8601" value={a.iso} /><Row label="UTC" value={a.utc} /><Row label="Local" value={a.local} /></>)}
      </div>
      <div className="flex flex-col gap-3">
        <Panel label="Date → Timestamp" actions={<button className="btn" onClick={() => setDate(new Date().toISOString())}>{t("now")}</button>}>
          <input className="field" value={date} onChange={(e) => setDate(e.target.value)} placeholder="2024-01-01T00:00:00Z" />
        </Panel>
        <ErrorBox message={e2} />
        {b && (<><Row label="Seconds" value={String(b.seconds)} /><Row label="Milliseconds" value={String(b.milliseconds)} /></>)}
      </div>
    </div>
  );
}

const BASES: [string, string][] = [["2", "Binary (2)"], ["8", "Octal (8)"], ["10", "Decimal (10)"], ["16", "Hex (16)"], ["36", "Base 36"]];

export function NumberBase() {
  const [value, setValue] = useState("255");
  const [from, setFrom] = useState("10");
  let res: Record<string, string> = {};
  let error = "";
  try { res = convertBase(value, Number(from)); } catch (e) { error = (e as Error).message; }
  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-3">
        <input className="field" value={value} onChange={(e) => setValue(e.target.value)} />
        <Select label="From" value={from} onChange={setFrom} choices={BASES} />
      </div>
      <ErrorBox message={error} />
      {BASES.map(([b, l]) => res[b] !== undefined && <Row key={b} label={l} value={res[b]} />)}
    </div>
  );
}

export function Cron() {
  const [expr, setExpr] = useState("*/15 9-17 * * 1-5");
  let desc = "", runs: string[] = [], error = "";
  try {
    if (expr.trim()) {
      desc = cronstrue.toString(expr);
      const it = CronExpressionParser.parse(expr);
      runs = it.take(10).map((d) => d.toDate().toString());
    }
  } catch (e) { error = e instanceof Error ? e.message : String(e); }
  return (
    <div className="flex flex-col gap-4">
      <input className="field" value={expr} onChange={(e) => setExpr(e.target.value)} placeholder="* * * * *" />
      <ErrorBox message={error} />
      {desc && !error && <p className="text-lg font-semibold">{desc}</p>}
      {runs.length > 0 && !error && (
        <ol className="list-decimal pl-6 font-mono text-sm">
          {runs.map((r, i) => <li key={i}>{r}</li>)}
        </ol>
      )}
    </div>
  );
}
