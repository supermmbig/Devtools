import type { Locale } from "./i18n";

export type Category = "data" | "web" | "security" | "format" | "utils";

export interface Tool {
  slug: string;
  category: Category;
  icon: string;
  text: Record<Locale, { title: string; desc: string }>;
}

export const categories: Category[] = ["data", "web", "security", "format", "utils"];

export const tools: Tool[] = [
  { slug: "json", category: "data", icon: "{ }", text: {
    en: { title: "JSON Formatter", desc: "Format, validate and minify JSON with syntax highlighting" },
    th: { title: "จัดรูปแบบ JSON", desc: "จัดรูปแบบ ตรวจสอบ และย่อ JSON" } } },
  { slug: "yaml", category: "data", icon: "Y↔J", text: {
    en: { title: "YAML ↔ JSON", desc: "Convert between YAML and JSON formats" },
    th: { title: "YAML ↔ JSON", desc: "แปลงระหว่าง YAML และ JSON" } } },
  { slug: "json-xml", category: "data", icon: "J↔X", text: {
    en: { title: "JSON ↔ XML", desc: "Convert between JSON and XML formats instantly" },
    th: { title: "JSON ↔ XML", desc: "แปลงระหว่าง JSON และ XML ทันที" } } },
  { slug: "xslt", category: "data", icon: "XSL", text: {
    en: { title: "XSLT Transform", desc: "Transform XML using XSLT stylesheets with version support" },
    th: { title: "แปลง XSLT", desc: "แปลง XML ด้วย XSLT stylesheet" } } },
  { slug: "diff", category: "data", icon: "±", text: {
    en: { title: "Diff Viewer", desc: "Compare two text blocks and highlight differences" },
    th: { title: "เปรียบเทียบข้อความ", desc: "เปรียบเทียบข้อความสองชุดและไฮไลต์ความแตกต่าง" } } },
  { slug: "html-pretty", category: "web", icon: "</>", text: {
    en: { title: "HTML Formatter", desc: "Format and beautify HTML with UTF-8 support" },
    th: { title: "จัดรูปแบบ HTML", desc: "จัดรูปแบบ HTML ให้อ่านง่าย รองรับ UTF-8" } } },
  { slug: "html-minify", category: "web", icon: "<·>", text: {
    en: { title: "HTML Minifier", desc: "Minify and compress HTML to reduce file size" },
    th: { title: "ย่อ HTML", desc: "ย่อและบีบอัด HTML เพื่อลดขนาดไฟล์" } } },
  { slug: "css", category: "web", icon: "CSS", text: {
    en: { title: "CSS Formatter", desc: "Format and minify CSS code with syntax highlighting" },
    th: { title: "จัดรูปแบบ CSS", desc: "จัดรูปแบบและย่อโค้ด CSS" } } },
  { slug: "markdown", category: "web", icon: "MD", text: {
    en: { title: "Markdown Preview", desc: "Write Markdown and preview the rendered HTML output" },
    th: { title: "พรีวิว Markdown", desc: "เขียน Markdown และดูผลลัพธ์ HTML" } } },
  { slug: "base64", category: "security", icon: "B64", text: {
    en: { title: "Base64", desc: "Encode and decode Base64 strings and files" },
    th: { title: "Base64", desc: "เข้ารหัสและถอดรหัส Base64 สำหรับข้อความและไฟล์" } } },
  { slug: "jwt", category: "security", icon: "JWT", text: {
    en: { title: "JWT Decoder", desc: "Decode and inspect JWT tokens locally — no data sent externally" },
    th: { title: "ถอดรหัส JWT", desc: "ถอดรหัสและตรวจสอบ JWT ในเครื่อง ไม่ส่งข้อมูลออกภายนอก" } } },
  { slug: "url", category: "security", icon: "%20", text: {
    en: { title: "URL Encoder", desc: "Encode, decode URLs and parse query strings" },
    th: { title: "เข้ารหัส URL", desc: "เข้ารหัส ถอดรหัส URL และแยก query string" } } },
  { slug: "hash", category: "security", icon: "#", text: {
    en: { title: "Hash Generator", desc: "Generate SHA-1, SHA-256, and SHA-512 hashes from text or files" },
    th: { title: "สร้างค่าแฮช", desc: "สร้างแฮช SHA-1, SHA-256 และ SHA-512 จากข้อความหรือไฟล์" } } },
  { slug: "image-base64", category: "security", icon: "IMG", text: {
    en: { title: "Image to Base64", desc: "Encode images to Base64 data URIs for embedding in HTML or CSS" },
    th: { title: "รูปภาพเป็น Base64", desc: "แปลงรูปภาพเป็น Base64 data URI สำหรับ HTML หรือ CSS" } } },
  { slug: "sql", category: "format", icon: "SQL", text: {
    en: { title: "SQL Formatter", desc: "Format and minify SQL queries with dialect support" },
    th: { title: "จัดรูปแบบ SQL", desc: "จัดรูปแบบและย่อ SQL รองรับหลาย dialect" } } },
  { slug: "regex", category: "utils", icon: ".*", text: {
    en: { title: "Regex Tester", desc: "Test regular expressions with live match highlighting" },
    th: { title: "ทดสอบ Regex", desc: "ทดสอบ regular expression พร้อมไฮไลต์ผลที่ตรง" } } },
  { slug: "color", category: "utils", icon: "🎨", text: {
    en: { title: "Color Converter", desc: "Convert between HEX, RGB, HSL, and OKLCH color formats" },
    th: { title: "แปลงสี", desc: "แปลงระหว่าง HEX, RGB, HSL และ OKLCH" } } },
  { slug: "uuid", category: "utils", icon: "ID", text: {
    en: { title: "UUID Generator", desc: "Generate RFC 4122 v4 UUIDs" },
    th: { title: "สร้าง UUID", desc: "สร้าง UUID v4 ตาม RFC 4122" } } },
  { slug: "timestamp", category: "utils", icon: "⏱", text: {
    en: { title: "Timestamp Converter", desc: "Convert Unix timestamps to human-readable dates and vice versa" },
    th: { title: "แปลง Timestamp", desc: "แปลง Unix timestamp เป็นวันที่ และกลับกัน" } } },
  { slug: "number-base", category: "utils", icon: "0x", text: {
    en: { title: "Number Base Converter", desc: "Convert numbers between binary, octal, decimal, hex, and base 36" },
    th: { title: "แปลงเลขฐาน", desc: "แปลงเลขระหว่างฐาน 2, 8, 10, 16 และ 36" } } },
  { slug: "cron", category: "utils", icon: "⏰", text: {
    en: { title: "Cron Parser", desc: "Parse cron expressions and preview next execution times" },
    th: { title: "วิเคราะห์ Cron", desc: "วิเคราะห์ cron expression และดูเวลาที่จะรันครั้งถัดไป" } } },
];

export const getTool = (slug: string) => tools.find((t) => t.slug === slug);
