# DevTools

ชุดเครื่องมือสำหรับนักพัฒนา 21 รายการ ใช้แปลง จัดรูปแบบ และประมวลผลโค้ด ทำงานในเบราว์เซอร์ทั้งหมด ไม่มีการส่งข้อมูลไปยังเซิร์ฟเวอร์

อ้างอิงจาก https://dev-tool-coral.vercel.app/en

## เครื่องมือ

| หมวดหมู่ | เครื่องมือ |
| --- | --- |
| แปลงข้อมูล | JSON Formatter, YAML ↔ JSON, JSON ↔ XML, XSLT Transform (XSLT 1.0), Diff Viewer |
| HTML และ CSS | HTML Formatter, HTML Minifier, CSS Formatter, Markdown Preview |
| การเข้ารหัสและความปลอดภัย | Base64, JWT Decoder, URL Encoder, Hash Generator (SHA-1/256/512), Image to Base64 |
| ตัวจัดรูปแบบ | SQL Formatter |
| ยูทิลิตี้ | Regex Tester, Color Converter (HEX/RGB/HSL/OKLCH), UUID v4, Timestamp Converter, Number Base Converter, Cron Parser |

## เทคโนโลยีที่ใช้

- Next.js 14 (App Router), React 18, TypeScript
- Tailwind CSS
- Vitest สำหรับ unit test
- ไลบรารี: `yaml`, `fast-xml-parser`, `diff`, `prettier`, `sql-formatter`, `marked` + `dompurify`, `cronstrue`, `cron-parser`

## เริ่มต้นใช้งาน

ต้องใช้ Node.js 18 ขึ้นไป

```bash
npm install
npm run dev      # http://localhost:3000
```

| คำสั่ง | คำอธิบาย |
| --- | --- |
| `npm run dev` | เริ่ม dev server |
| `npm run build` | build สำหรับ production |
| `npm start` | รัน production build |
| `npm test` | รัน unit test |

## โครงสร้างโปรเจกต์

```
src/
  app/[locale]/            หน้าเว็บ: หน้าแรกและ tools/[slug]
  components/              Shell (sidebar/แถบบน), UI ที่ใช้ร่วมกัน, ตัวโหลดเครื่องมือ
  lib/
    convert.ts, color.ts   ตรรกะการแปลงข้อมูล (มี unit test)
    i18n.ts                ข้อความ UI (en, th) และฟังก์ชันเกี่ยวกับภาษา
    registry.ts            รายการเครื่องมือ: slug, หมวดหมู่, ไอคอน, ชื่อ/คำอธิบาย
  tools/                   คอมโพเนนต์เครื่องมือแยกตามหมวดหมู่
  middleware.ts            redirect / ไปยัง /en หรือ /th
```

## วิธีเพิ่มเครื่องมือใหม่

1. เพิ่มรายการใน `src/lib/registry.ts` (พร้อมข้อความ `en` และ `th`)
2. สร้างคอมโพเนนต์ในไฟล์ที่ตรงหมวดหมู่ใต้ `src/tools/` (คอมโพเนนต์ `Converter` ใน `src/components/ui.tsx` ใช้กับเครื่องมือแบบ input → output ทั่วไปได้)
3. ลงทะเบียนใน `src/components/ToolLoader.tsx`

## ภาษา

รองรับอังกฤษ (`/en`) และไทย (`/th`) เพิ่มข้อความ UI ที่ `src/lib/i18n.ts` และข้อความของเครื่องมือที่ `src/lib/registry.ts`

## หมายเหตุ

- XSLT ใช้ตัวประมวลผลที่มีในเบราว์เซอร์ จึงรองรับเฉพาะ XSLT 1.0
- Deploy บน Vercel ได้โดยไม่ต้องตั้งค่าเพิ่มเติม
