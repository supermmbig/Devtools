"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useT } from "./LocaleProvider";

export function CopyButton({ text }: { text: string }) {
  const { t } = useT();
  const [done, setDone] = useState(false);
  return (
    <button
      className="btn"
      disabled={!text}
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setDone(true);
        setTimeout(() => setDone(false), 1200);
      }}
    >
      {done ? t("copied") : t("copy")}
    </button>
  );
}

export function Panel({ label, actions, children }: { label: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex min-h-[2rem] items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">{label}</h2>
        <div className="flex gap-2">{actions}</div>
      </div>
      {children}
    </div>
  );
}

export function ErrorBox({ message }: { message: string }) {
  const { t } = useT();
  if (!message) return null;
  return (
    <div role="alert" className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200">
      <b>{t("error")}:</b> {message}
    </div>
  );
}

export function Select({
  label, value, onChange, choices,
}: { label: string; value: string; onChange: (v: string) => void; choices: [string, string][] }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      {label}
      <select className="field !w-auto !py-1" value={value} onChange={(e) => onChange(e.target.value)}>
        {choices.map(([v, l]) => (
          <option key={v} value={v}>{l}</option>
        ))}
      </select>
    </label>
  );
}

export function FileButton({ accept, onText }: { accept?: string; onText: (s: string) => void }) {
  const { t } = useT();
  const ref = useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        ref={ref}
        type="file"
        accept={accept}
        hidden
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f) onText(await f.text());
          e.target.value = "";
        }}
      />
      <button className="btn" onClick={() => ref.current?.click()}>{t("upload")}</button>
    </>
  );
}

export interface OptionDef {
  key: string;
  label: string;
  choices: [string, string][];
}

interface ConverterProps {
  options?: OptionDef[];
  sample?: string;
  run: (input: string, opts: Record<string, string>) => string | Promise<string>;
  inputLabel?: string;
  outputLabel?: string;
  onInputChange?: (input: string) => void;
}

/** Generic input → output tool; recomputes live and surfaces thrown errors. */
export function Converter({ options = [], sample = "", run, inputLabel, outputLabel, onInputChange }: ConverterProps) {
  const { t } = useT();
  const [input, setInput] = useState("");
  const [opts, setOpts] = useState<Record<string, string>>(
    Object.fromEntries(options.map((o) => [o.key, o.choices[0][0]])),
  );
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  useEffect(() => onInputChange?.(input), [input]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let live = true;
    (async () => {
      if (!input.trim()) { setOutput(""); setError(""); return; }
      try {
        const out = await run(input, opts);
        if (live) { setOutput(out); setError(""); }
      } catch (e) {
        if (live) { setOutput(""); setError(e instanceof Error ? e.message : String(e)); }
      }
    })();
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input, opts]);

  return (
    <div className="flex flex-col gap-4">
      {options.length > 0 && (
        <div className="flex flex-wrap gap-4">
          {options.map((o) =>
            o.choices.length === 2 ? (
              <div key={o.key} className="flex items-center gap-2">
                <div className="flex overflow-hidden rounded-lg border border-slate-200 bg-white text-sm dark:border-slate-700 dark:bg-slate-900">
                  {o.choices.map(([v, l]) => (
                    <button
                      key={v}
                      onClick={() => setOpts({ ...opts, [o.key]: v })}
                      className={`px-4 py-1.5 font-medium ${opts[o.key] === v ? "bg-blue-600 text-white" : ""}`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
                <button
                  className="btn"
                  aria-label="Swap"
                  onClick={() => {
                    setOpts({ ...opts, [o.key]: o.choices.find(([v]) => v !== opts[o.key])![0] });
                    if (output) setInput(output);
                  }}
                >
                  ⇄
                </button>
              </div>
            ) : (
              <Select key={o.key} label={o.label} value={opts[o.key]} choices={o.choices}
                onChange={(v) => setOpts({ ...opts, [o.key]: v })} />
            ),
          )}
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        <Panel
          label={inputLabel ?? t("input")}
          actions={
            <>
              {sample && <button className="btn" onClick={() => setInput(sample)}>{t("sample")}</button>}
              <FileButton onText={setInput} />
              <button className="btn" onClick={() => setInput("")}>{t("clear")}</button>
            </>
          }
        >
          <textarea className="field h-80" spellCheck={false} value={input} onChange={(e) => setInput(e.target.value)} />
        </Panel>
        <Panel label={outputLabel ?? t("output")} actions={<CopyButton text={output} />}>
          <textarea className="field h-80" readOnly spellCheck={false} value={output} />
        </Panel>
      </div>
      <ErrorBox message={error} />
    </div>
  );
}

export function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-28 shrink-0 text-sm text-slate-500">{label}</span>
      <input className="field" readOnly value={value} />
      <CopyButton text={value} />
    </div>
  );
}
