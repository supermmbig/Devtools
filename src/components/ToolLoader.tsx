"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";

const loaders: Record<string, () => Promise<ComponentType>> = {
  json: () => import("@/tools/data").then((m) => m.Json),
  yaml: () => import("@/tools/data").then((m) => m.Yaml),
  "json-xml": () => import("@/tools/data").then((m) => m.JsonXml),
  xslt: () => import("@/tools/data").then((m) => m.Xslt),
  diff: () => import("@/tools/data").then((m) => m.DiffViewer),
  "html-pretty": () => import("@/tools/web").then((m) => m.HtmlPretty),
  "html-minify": () => import("@/tools/web").then((m) => m.HtmlMinify),
  css: () => import("@/tools/web").then((m) => m.Css),
  markdown: () => import("@/tools/web").then((m) => m.MarkdownPreview),
  base64: () => import("@/tools/encoding").then((m) => m.Base64),
  jwt: () => import("@/tools/encoding").then((m) => m.Jwt),
  url: () => import("@/tools/encoding").then((m) => m.UrlTool),
  hash: () => import("@/tools/encoding").then((m) => m.Hash),
  "image-base64": () => import("@/tools/encoding").then((m) => m.ImageBase64),
  sql: () => import("@/tools/utils").then((m) => m.Sql),
  regex: () => import("@/tools/utils").then((m) => m.Regex),
  color: () => import("@/tools/utils").then((m) => m.Color),
  uuid: () => import("@/tools/utils").then((m) => m.Uuid),
  timestamp: () => import("@/tools/utils").then((m) => m.Timestamp),
  "number-base": () => import("@/tools/utils").then((m) => m.NumberBase),
  cron: () => import("@/tools/utils").then((m) => m.Cron),
};

const components: Record<string, ComponentType> = Object.fromEntries(
  Object.entries(loaders).map(([slug, load]) => [slug, dynamic(load, { ssr: false })]),
);

export default function ToolLoader({ slug }: { slug: string }) {
  const Tool = components[slug];
  return Tool ? <Tool /> : null;
}
