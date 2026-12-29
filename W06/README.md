# ระบบคำร้องขอใช้ห้อง (Next.js)

## ความต้องการ
- Node.js 22.13 ขึ้นไป (ใช้ `node:sqlite` ที่มากับ Node.js ไม่ต้องติดตั้งฐานข้อมูลเพิ่ม)

## วิธีรัน
```bash
npm install
npm run dev
```
- แบบฟอร์ม: http://localhost:3000
- ฐานข้อมูลสร้างอัตโนมัติที่ `data/app.db` (โครงสร้างอยู่ใน `db/schema.sql`)

## API
| หน้าที่ | Method | URL |
| --- | --- | --- |
| บันทึกข้อมูล | POST | `/api/room-requests` |
| แสดงข้อมูลทั้งหมด | GET | `/api/room-requests` |
| แสดงข้อมูลตาม id | GET | `/api/room-requests/{id}` |

## ทดสอบด้วย curl (macOS / Linux / Git Bash)
```bash
curl -i -X POST http://localhost:3000/api/room-requests \
  -H "Content-Type: application/json" \
  -d @sample-request.json

curl http://localhost:3000/api/room-requests

curl http://localhost:3000/api/room-requests/1
```

## ข้อควรระวังก่อนใช้งานจริง
API ยังไม่มีการยืนยันตัวตน ข้อมูลอีเมลและเบอร์โทรจึงเปิดอ่านได้ทุกคนที่เข้าถึงเซิร์ฟเวอร์
