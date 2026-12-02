"use client";

import { useMemo, useState } from "react";
import { diffLines } from "diff";
import { formatJson, minifyJson, yamlToJson, jsonToYaml, xmlToJson, jsonToXml } from "@/lib/convert";
import { Converter, CopyButton, ErrorBox, Panel, Select } from "@/components/ui";
import { useT } from "@/components/LocaleProvider";

export function Json() {
  return (
    <Converter
      sample='{"name":"Dev Tools","tags":["json","format"],"nested":{"ok":true}}'
      options={[{ key: "mode", label: "Mode", choices: [["2", "Format (2 spaces)"], ["4", "Format (4 spaces)"], ["tab", "Format (tab)"], ["min", "Minify"]] }]}
      run={(i, o) => (o.mode === "min" ? minifyJson(i) : formatJson(i, o.mode === "tab" ? "tab" : Number(o.mode)))}
    />
  );
}

export function Yaml() {
  return (
    <Converter
      sample={"name: Dev Tools\ntags:\n  - yaml\n  - json\n"}
      options={[{ key: "mode", label: "Direction", choices: [["y2j", "YAML → JSON"], ["j2y", "JSON → YAML"]] }]}
      run={(i, o) => (o.mode === "y2j" ? yamlToJson(i) : jsonToYaml(i))}
    />
  );
}

export function JsonXml() {
  return (
    <Converter
      sample='{"root":{"item":["a","b"],"@_id":"1"}}'
      options={[{ key: "mode", label: "Direction", choices: [["j2x", "JSON → XML"], ["x2j", "XML → JSON"]] }]}
      run={(i, o) => (o.mode === "j2x" ? jsonToXml(i) : xmlToJson(i))}
    />
  );
}

const XML_SAMPLE = `<people><person><name>Ada</name></person><person><name>Linus</name></person></people>`;
const XSL_SAMPLE = `<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:output method="text"/>
  <xsl:template match="/">
    <xsl:for-each select="people/person">
      <xsl:value-of select="name"/><xsl:text>&#10;</xsl:text>
    </xsl:for-each>
  </xsl:template>
</xsl:stylesheet>`;

export function Xslt() {
  const { t } = useT();
  const [xml, setXml] = useState("");
  const [xsl, setXsl] = useState("");
  const [out, setOut] = useState("");
  const [error, setError] = useState("");

  const run = () => {
    try {
      const parse = (s: string) => {
        const d = new DOMParser().parseFromString(s, "application/xml");
        const err = d.querySelector("parsererror");
        if (err) throw new Error(err.textContent ?? "XML parse error");
        return d;
      };
      const p = new XSLTProcessor();
      p.importStylesheet(parse(xsl));
      const res = p.transformToDocument(parse(xml));
      const text = res.documentElement?.nodeName === "transformiix:result"
        ? res.documentElement.textContent ?? ""
        : new XMLSerializer().serializeToString(res);
      setOut(text);
      setError("");
    } catch (e) {
      setOut("");
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 md:grid-cols-2">
        <Panel label="XML" actions={<button className="btn" onClick={() => { setXml(XML_SAMPLE); setXsl(XSL_SAMPLE); }}>{t("sample")}</button>}>
          <textarea className="field h-64" spellCheck={false} value={xml} onChange={(e) => setXml(e.target.value)} />
        </Panel>
        <Panel label="XSLT">
          <textarea className="field h-64" spellCheck={false} value={xsl} onChange={(e) => setXsl(e.target.value)} />
        </Panel>
      </div>
      <div>
        <button className="btn btn-primary" onClick={run}>Transform</button>
        <span className="ml-3 text-xs text-slate-500">XSLT 1.0 (browser engine)</span>
      </div>
      <ErrorBox message={error} />
      <Panel label={t("output")} actions={<CopyButton text={out} />}>
        <textarea className="field h-64" readOnly value={out} />
      </Panel>
    </div>
  );
}

export function DiffViewer() {
  const { t } = useT();
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [mode, setMode] = useState("lines");
  const parts = useMemo(() => (a || b ? diffLines(a, b) : []), [a, b]);
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 md:grid-cols-2">
        <Panel label="Original" actions={<button className="btn" onClick={() => { setA("one\ntwo\nthree"); setB("one\n2\nthree\nfour"); }}>{t("sample")}</button>}>
          <textarea className="field h-48" spellCheck={false} value={a} onChange={(e) => setA(e.target.value)} />
        </Panel>
        <Panel label="Changed">
          <textarea className="field h-48" spellCheck={false} value={b} onChange={(e) => setB(e.target.value)} />
        </Panel>
      </div>
      <Select label="View" value={mode} onChange={setMode} choices={[["lines", "Full"], ["changes", "Changes only"]]} />
      <pre className="field overflow-auto whitespace-pre-wrap">
        {parts
          .filter((p) => mode === "lines" || p.added || p.removed)
          .map((p, i) => (
            <span
              key={i}
              className={p.added ? "block bg-green-100 text-green-900 dark:bg-green-950 dark:text-green-200" : p.removed ? "block bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200" : "block"}
            >
              {p.value.replace(/\n$/, "").split("\n").map((l) => `${p.added ? "+ " : p.removed ? "- " : "  "}${l}`).join("\n")}
            </span>
          ))}
      </pre>
    </div>
  );
}
