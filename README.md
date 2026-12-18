# ระบบบัญชีกิจกรรม เครือข่าย 6 (Deploy บน Render + เก็บไฟล์ใน Google ไดรฟ์)

ข้อมูลโรงเรียน/รายจ่าย (`data.json`) และสลิปทั้งหมดจะถูกเก็บในโฟลเดอร์ **Network6 Accounting** ใน Google ไดรฟ์ของคุณ
ถ้าตั้ง `GOOGLE_DRIVE_FOLDER_ID` จะใช้โฟลเดอร์ที่ระบุ (ID คือส่วนหลัง `/folders/` ในลิงก์โฟลเดอร์) ถ้าไม่ตั้งระบบจะสร้างโฟลเดอร์ใหม่ให้เอง

## 1) ขอสิทธิ์ใช้ Google ไดรฟ์ (ทำครั้งเดียว)
1. เข้า https://console.cloud.google.com → สร้างโปรเจกต์ → เปิดใช้ **Google Drive API**
2. APIs & Services → **OAuth consent screen** → ประเภท External → กรอกชื่อแอป/อีเมล แล้วกด **Publish app** (ให้เป็น In production)
   *ถ้าปล่อยเป็นโหมด Testing refresh token จะหมดอายุใน 7 วัน*
3. Credentials → Create credentials → **OAuth client ID** → Web application → Authorized redirect URI: `https://developers.google.com/oauthplayground`
   จดค่า **Client ID** และ **Client secret**
4. เปิด https://developers.google.com/oauthplayground → ไอคอนเฟือง → ติ๊ก *Use your own OAuth credentials* ใส่ Client ID/secret
   → Step 1 พิมพ์ scope `https://www.googleapis.com/auth/drive` (ถ้าใช้โฟลเดอร์เดิม) หรือ `.../auth/drive.file` (ถ้าให้ระบบสร้างโฟลเดอร์เอง) → Authorize APIs (ล็อกอินด้วยบัญชี Google ที่จะเก็บไฟล์)
   → Step 2 กด Exchange authorization code → คัดลอก **Refresh token**

## 2) Deploy บน Render
1. อัปโหลดโฟลเดอร์นี้ขึ้น GitHub → Render: New → Blueprint (ใช้ render.yaml) หรือ Web Service (Start: `node server.js`)
2. ตั้ง Environment: `APP_USER`, `APP_PASS`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN` และ `GOOGLE_DRIVE_FOLDER_ID` (ไม่บังคับ)
3. Deploy แล้วเปิด URL ที่ได้

## หมายเหตุ
- ถ้าไม่ตั้งค่า GOOGLE_* ระบบจะเก็บไฟล์ในเครื่อง (โฟลเดอร์ `data/` หรือ `DATA_DIR`) แทน
- แผน Free ของ Render จะหลับเมื่อไม่มีคนใช้ ครั้งแรกที่เปิดอาจช้าประมาณ 1 นาที
- ห้ามย้าย/ลบไฟล์ `data.json` ในโฟลเดอร์ไดรฟ์ ถ้าลบข้อมูลจะหาย ส่วนสลิปเปิดดูได้จากโฟลเดอร์ได้เลย
- ไม่ตั้ง APP_USER/APP_PASS = 666666 / 666666 (เดาง่าย ควรตั้งใหม่)
