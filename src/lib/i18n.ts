export const locales = ["en", "th"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export const isLocale = (v: string): v is Locale => (locales as readonly string[]).includes(v);

type Dict = Record<string, string>;

export const ui: Record<Locale, Dict> = {
  en: {
    siteTitle: "Developer Tools",
    siteDesc: "A powerful suite of developer utilities for transforming, formatting, and processing code.",
    privacy: "All processing happens in your browser. No data is sent to any server.",
    back: "All tools",
    input: "Input",
    output: "Output",
    copy: "Copy",
    copied: "Copied!",
    clear: "Clear",
    sample: "Sample",
    download: "Download",
    upload: "Upload file",
    error: "Error",
    generate: "Generate",
    count: "Count",
    now: "Now",
    "cat.data": "Data Conversion",
    "cat.web": "HTML & CSS",
    "cat.security": "Encoding & Security",
    "cat.format": "Formatters",
    "cat.utils": "Utilities",
    notFound: "Tool not found",
  },
  th: {
    siteTitle: "เครื่องมือนักพัฒนา",
    siteDesc: "ชุดเครื่องมือสำหรับนักพัฒนา ใช้แปลง จัดรูปแบบ และประมวลผลโค้ด",
    privacy: "ประมวลผลในเบราว์เซอร์ทั้งหมด ไม่มีการส่งข้อมูลไปยังเซิร์ฟเวอร์",
    back: "เครื่องมือทั้งหมด",
    input: "ข้อมูลเข้า",
    output: "ผลลัพธ์",
    copy: "คัดลอก",
    copied: "คัดลอกแล้ว!",
    clear: "ล้าง",
    sample: "ตัวอย่าง",
    download: "ดาวน์โหลด",
    upload: "อัปโหลดไฟล์",
    error: "ข้อผิดพลาด",
    generate: "สร้าง",
    count: "จำนวน",
    now: "ตอนนี้",
    "cat.data": "แปลงข้อมูล",
    "cat.web": "HTML และ CSS",
    "cat.security": "การเข้ารหัสและความปลอดภัย",
    "cat.format": "ตัวจัดรูปแบบ",
    "cat.utils": "ยูทิลิตี้",
    notFound: "ไม่พบเครื่องมือ",
  },
};
