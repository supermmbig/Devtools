import { describe, it, expect } from "vitest";
import {
  formatJson, minifyJson, yamlToJson, jsonToYaml, xmlToJson, jsonToXml, minifyCss, minifyHtml,
  base64Encode, base64Decode, decodeJwt, parseQuery, hashText, convertBase, timestampToDate, dateToTimestamp,
} from "@/lib/convert";
import { colorFormats } from "@/lib/color";

describe("convert", () => {
  it("json", () => {
    expect(formatJson('{"a":1}', 2)).toBe('{\n  "a": 1\n}');
    expect(minifyJson('{ "a": 1 }')).toBe('{"a":1}');
    expect(() => formatJson("{")).toThrow();
  });
  it("yaml <-> json", () => {
    expect(JSON.parse(yamlToJson("a: 1\nb: [x, y]"))).toEqual({ a: 1, b: ["x", "y"] });
    expect(jsonToYaml('{"a":1}')).toBe("a: 1\n");
  });
  it("xml <-> json", () => {
    expect(JSON.parse(xmlToJson('<r id="1"><a>2</a></r>'))).toEqual({ r: { "@_id": "1", a: 2 } });
    expect(jsonToXml('{"r":{"a":2}}')).toContain("<a>2</a>");
  });
  it("minify css/html", () => {
    expect(minifyCss("a {\n color : red;\n}")).toBe("a{color:red}");
    expect(minifyHtml("<div>\n  <p> hi </p>\n</div>")).toBe("<div><p> hi </p></div>");
  });
  it("base64 utf-8", () => {
    expect(base64Decode(base64Encode("สวัสดี"))).toBe("สวัสดี");
    expect(base64Encode("??>>", true)).toBe("Pz8-Pg");
  });
  it("jwt", () => {
    const t = `${base64Encode('{"alg":"HS256"}', true)}.${base64Encode('{"sub":"1"}', true)}.sig`;
    expect(decodeJwt(t).payload).toEqual({ sub: "1" });
  });
  it("url query", () => {
    expect(parseQuery("https://x.com/?a=1&b=two%20words")).toEqual([["a", "1"], ["b", "two words"]]);
  });
  it("hash", async () => {
    expect(await hashText("abc", "SHA-1")).toBe("a9993e364706816aba3e25717850c26c9cd0d89d");
  });
  it("number base", () => {
    expect(convertBase("ff", 16)["10"]).toBe("255");
    expect(() => convertBase("2", 2)).toThrow();
  });
  it("timestamp", () => {
    expect(timestampToDate("0", "s").iso).toBe("1970-01-01T00:00:00.000Z");
    expect(dateToTimestamp("1970-01-01T00:00:01Z").seconds).toBe(1);
  });
});

describe("color", () => {
  it("converts", () => {
    const c = colorFormats("#ff0000");
    expect(c.rgbStr).toBe("rgb(255, 0, 0)");
    expect(c.hslStr).toBe("hsl(0, 100%, 50%)");
    expect(c.oklchStr).toMatch(/^oklch\(62\.8/);
    expect(colorFormats(c.oklchStr).hex).toBe("#ff0000");
    expect(colorFormats("hsl(0, 100%, 50%)").hex).toBe("#ff0000");
  });
});
