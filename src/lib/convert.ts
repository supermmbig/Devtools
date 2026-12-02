import YAML from "yaml";
import { XMLParser, XMLBuilder } from "fast-xml-parser";

export function formatJson(input: string, indent: number | "tab" = 2): string {
  return JSON.stringify(JSON.parse(input), null, indent === "tab" ? "\t" : indent);
}

export function minifyJson(input: string): string {
  return JSON.stringify(JSON.parse(input));
}

export function yamlToJson(input: string, indent = 2): string {
  return JSON.stringify(YAML.parse(input), null, indent);
}

export function jsonToYaml(input: string): string {
  return YAML.stringify(JSON.parse(input));
}

const xmlOpts = { ignoreAttributes: false, attributeNamePrefix: "@_" };

export function xmlToJson(input: string, indent = 2): string {
  const parser = new XMLParser(xmlOpts);
  return JSON.stringify(parser.parse(input, true), null, indent);
}

export function jsonToXml(input: string): string {
  const builder = new XMLBuilder({ ...xmlOpts, format: true, indentBy: "  " });
  return builder.build(JSON.parse(input));
}

export function minifyCss(input: string): string {
  return input
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{}:;,>~])\s*/g, "$1")
    .replace(/;}/g, "}")
    .trim();
}

export function minifyHtml(input: string): string {
  const keep: string[] = [];
  const stash = (m: string) => `\u0000${keep.push(m) - 1}\u0000`;
  return input
    .replace(/<(pre|textarea|script|style)\b[\s\S]*?<\/\1>/gi, stash)
    .replace(/<!--(?!\[if)[\s\S]*?-->/g, "")
    .replace(/\s+/g, " ")
    .replace(/>\s+</g, "><")
    .trim()
    .replace(/\u0000(\d+)\u0000/g, (_, i) => keep[Number(i)]);
}

export function base64Encode(text: string, urlSafe = false): string {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  const out = btoa(bin);
  return urlSafe ? out.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") : out;
}

export function base64Decode(text: string): string {
  let s = text.trim().replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  const bin = atob(s);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

export function decodeJwt(token: string) {
  const parts = token.trim().split(".");
  if (parts.length < 2) throw new Error("Invalid JWT: expected at least 2 parts");
  const header = JSON.parse(base64Decode(parts[0]));
  const payload = JSON.parse(base64Decode(parts[1]));
  let expiry: string | null = null;
  if (typeof payload.exp === "number") {
    expiry = `${new Date(payload.exp * 1000).toISOString()} (${
      payload.exp * 1000 < Date.now() ? "expired" : "valid"
    })`;
  }
  return { header, payload, signature: parts[2] ?? "", expiry };
}

export function parseQuery(url: string): [string, string][] {
  const q = url.includes("?") ? url.slice(url.indexOf("?") + 1).split("#")[0] : url;
  return Array.from(new URLSearchParams(q).entries());
}

export type HashAlgo = "SHA-1" | "SHA-256" | "SHA-512";

export async function hashBytes(data: ArrayBuffer | Uint8Array, algo: HashAlgo): Promise<string> {
  const buf = await crypto.subtle.digest(algo, data as BufferSource);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export const hashText = (text: string, algo: HashAlgo) =>
  hashBytes(new TextEncoder().encode(text), algo);

export function uuidv4(): string {
  return crypto.randomUUID();
}

export function convertBase(value: string, from: number): Record<string, string> {
  const digits = "0123456789abcdefghijklmnopqrstuvwxyz";
  const v = value.trim().toLowerCase();
  if (!v) return {};
  let n = 0n;
  for (const ch of v) {
    const d = digits.indexOf(ch);
    if (d < 0 || d >= from) throw new Error(`Invalid digit "${ch}" for base ${from}`);
    n = n * BigInt(from) + BigInt(d);
  }
  return { "2": n.toString(2), "8": n.toString(8), "10": n.toString(10), "16": n.toString(16), "36": n.toString(36) };
}

export function timestampToDate(input: string, unit: "s" | "ms") {
  const n = Number(input);
  if (!Number.isFinite(n)) throw new Error("Invalid number");
  const d = new Date(unit === "s" ? n * 1000 : n);
  if (isNaN(d.getTime())) throw new Error("Out of range");
  return { iso: d.toISOString(), utc: d.toUTCString(), local: d.toString() };
}

export function dateToTimestamp(input: string) {
  const d = new Date(input);
  if (isNaN(d.getTime())) throw new Error("Invalid date");
  return { seconds: Math.floor(d.getTime() / 1000), milliseconds: d.getTime() };
}
