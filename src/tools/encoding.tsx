"use client";

import { useEffect, useState } from "react";
import { base64Decode, base64Encode, decodeJwt, hashBytes, hashText, parseQuery, type HashAlgo } from "@/lib/convert";
import { Converter, CopyButton, ErrorBox, FileButton, Panel, Select } from "@/components/ui";
import { useT } from "@/components/LocaleProvider";

export function Base64() {
  const { t } = useT();
  const [fileOut, setFileOut] = useState("");
  return (
    <div className="flex flex-col gap-4">
      <Converter
        sample="Hello, สวัสดี 👋"
        options={[
          { key: "mode", label: "Mode", choices: [["enc", "Encode"], ["dec", "Decode"]] },
          { key: "safe", label: "Alphabet", choices: [["std", "Standard"], ["url", "URL-safe"]] },
        ]}
        run={(i, o) => (o.mode === "enc" ? base64Encode(i, o.safe === "url") : base64Decode(i))}
      />
      <Panel label={`${t("upload")} → Base64`} actions={<CopyButton text={fileOut} />}>
        <input
          type="file"
          className="text-sm"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            const bytes = new Uint8Array(await f.arrayBuffer());
            let bin = "";
            bytes.forEach((b) => (bin += String.fromCharCode(b)));
            setFileOut(btoa(bin));
          }}
        />
        <textarea className="field h-32" readOnly value={fileOut} />
      </Panel>
    </div>
  );
}

const JWT_SAMPLE =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";

export function Jwt() {
  const { t } = useT();
  const [token, setToken] = useState("");
  let result: ReturnType<typeof decodeJwt> | null = null;
  let error = "";
  if (token.trim()) {
    try { result = decodeJwt(token); } catch (e) { error = e instanceof Error ? e.message : String(e); }
  }
  const pretty = (o: unknown) => JSON.stringify(o, null, 2);
  return (
    <div className="flex flex-col gap-4">
      <Panel label="JWT" actions={<><button className="btn" onClick={() => setToken(JWT_SAMPLE)}>{t("sample")}</button><button className="btn" onClick={() => setToken("")}>{t("clear")}</button></>}>
        <textarea className="field h-28" spellCheck={false} value={token} onChange={(e) => setToken(e.target.value)} />
      </Panel>
      <ErrorBox message={error} />
      {result && (
        <div className="grid gap-4 md:grid-cols-2">
          <Panel label="Header" actions={<CopyButton text={pretty(result.header)} />}>
            <pre className="field overflow-auto">{pretty(result.header)}</pre>
          </Panel>
          <Panel label="Payload" actions={<CopyButton text={pretty(result.payload)} />}>
            <pre className="field overflow-auto">{pretty(result.payload)}</pre>
          </Panel>
          {result.expiry && <p className="text-sm">exp: {result.expiry}</p>}
          <p className="break-all text-sm text-slate-500 md:col-span-2">Signature: {result.signature}</p>
        </div>
      )}
    </div>
  );
}

export function UrlTool() {
  const [input, setInput] = useState("");
  const params = input.trim() ? parseQuery(input) : [];
  return (
    <div className="flex flex-col gap-4">
      <Converter
        sample="https://example.com/search?q=hello world&lang=th"
        options={[
          { key: "mode", label: "Mode", choices: [["enc", "Encode component"], ["encuri", "Encode full URI"], ["dec", "Decode"]] },
        ]}
        onInputChange={setInput}
        run={(i, o) => (o.mode === "enc" ? encodeURIComponent(i) : o.mode === "encuri" ? encodeURI(i) : decodeURIComponent(i))}
      />
      {params.length > 0 && (
        <table className="w-full text-left text-sm">
          <thead><tr><th className="border-b p-2">Key</th><th className="border-b p-2">Value</th></tr></thead>
          <tbody>
            {params.map(([k, v], i) => (
              <tr key={i}><td className="border-b p-2 font-mono">{k}</td><td className="border-b p-2 font-mono">{v}</td></tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

const ALGOS: HashAlgo[] = ["SHA-1", "SHA-256", "SHA-512"];

export function Hash() {
  const { t } = useT();
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [hashes, setHashes] = useState<Record<string, string>>({});

  useEffect(() => {
    let live = true;
    (async () => {
      const data = file ? new Uint8Array(await file.arrayBuffer()) : null;
      if (!file && !text) { setHashes({}); return; }
      const entries = await Promise.all(
        ALGOS.map(async (a) => [a, data ? await hashBytes(data, a) : await hashText(text, a)] as const),
      );
      if (live) setHashes(Object.fromEntries(entries));
    })();
    return () => { live = false; };
  }, [text, file]);

  return (
    <div className="flex flex-col gap-4">
      <Panel label={t("input")} actions={<button className="btn" onClick={() => { setText(""); setFile(null); }}>{t("clear")}</button>}>
        <textarea className="field h-32" value={text} onChange={(e) => { setText(e.target.value); setFile(null); }} />
        <input type="file" className="text-sm" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        {file && <p className="text-xs text-slate-500">{file.name}</p>}
      </Panel>
      {ALGOS.map((a) => (
        <div key={a} className="flex items-center gap-2">
          <span className="w-20 text-sm font-semibold">{a}</span>
          <input className="field" readOnly value={hashes[a] ?? ""} />
          <CopyButton text={hashes[a] ?? ""} />
        </div>
      ))}
    </div>
  );
}

export function ImageBase64() {
  const { t } = useT();
  const [uri, setUri] = useState("");
  const [format, setFormat] = useState("uri");
  const out = !uri ? "" : format === "uri" ? uri : format === "img" ? `<img src="${uri}" alt="" />` : `background-image: url("${uri}");`;
  return (
    <div className="flex flex-col gap-4">
      <input
        type="file"
        accept="image/*"
        className="text-sm"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          const r = new FileReader();
          r.onload = () => setUri(String(r.result));
          r.readAsDataURL(f);
        }}
      />
      <Select label="Format" value={format} onChange={setFormat} choices={[["uri", "Data URI"], ["img", "HTML <img>"], ["css", "CSS background"]]} />
      {uri && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={uri} alt="preview" className="max-h-48 w-fit rounded border border-slate-300" />
      )}
      <Panel label={t("output")} actions={<CopyButton text={out} />}>
        <textarea className="field h-48" readOnly value={out} />
      </Panel>
    </div>
  );
}
