# ระบบบัญชีกิจกรรม เครือข่าย 6 (นำไป Deploy บน Render)

## ขั้นตอน
1. อัปโหลดโฟลเดอร์นี้ขึ้น GitHub (repo ใหม่)
2. Render → New → Blueprint (เลือก repo นี้ จะอ่านไฟล์ render.yaml) หรือ New → Web Service
   - Build Command: `echo ok`   Start Command: `node server.js`
   - เพิ่ม Disk: Mount Path `/var/data`
3. ตั้ง Environment Variables
   - `DATA_DIR` = `/var/data`
   - `APP_USER` = ชื่อผู้ใช้ที่ต้องการ
   - `APP_PASS` = รหัสผ่านที่ต้องการ
4. Deploy แล้วเปิด URL ที่ Render ให้

## หมายเหตุ
- ข้อมูลโรงเรียน/รายจ่าย (`data.json`) และสลิป (`slips/`) เก็บใน Disk ถ้าใช้แผน Free จะไม่มี Disk ข้อมูลจะหายเมื่อรีสตาร์ท
- รัน Local: `node server.js` แล้วเปิด http://localhost:3000 (ไม่ตั้ง APP_USER/APP_PASS = 666666 / 666666)
- ล็อกอินตรวจที่เซิร์ฟเวอร์ ไม่มีรหัสผ่านอยู่ในโค้ดหน้าเว็บ
