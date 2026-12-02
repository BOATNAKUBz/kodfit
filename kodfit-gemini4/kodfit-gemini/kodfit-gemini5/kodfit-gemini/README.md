# KODFIT — เดโม AI (Gemini)

## ในโฟลเดอร์มีอะไร
- `index.html` — หน้าแอป (แผนฝึก, แชท AI Coach, ค้นหา, โปรไฟล์)
- `api/gemini.js` — ตัวกลางฝั่งเซิร์ฟเวอร์ที่ส่งคำถามไป Gemini (ซ่อน API Key)

## ขั้นที่ 1: ขอ Gemini API Key (ฟรี)
1. เข้า https://aistudio.google.com แล้วล็อกอินด้วยบัญชี Google
2. กด **Get API key** → **Create API key**
3. คัดลอก Key เก็บไว้ (ขึ้นต้นด้วย `AIza…`) ห้ามโพสต์ที่สาธารณะ

## ขั้นที่ 2: ทดสอบในเครื่องก่อน (ไม่บังคับ)
1. ดับเบิลคลิก `index.html` ให้เปิดใน Chrome
2. ไปหน้า **แผนฝึก** จะมีช่องให้วาง API Key → วาง → บันทึก
3. กด **ให้ AI จัดแผน** / ไปหน้า **แชท** → KODFIT AI Coach แล้วลองถาม

## ขั้นที่ 3: ขึ้นเว็บด้วย Vercel (ฟรี) ให้ได้ลิงก์
1. สมัคร https://github.com → กด **New repository** ตั้งชื่อ `kodfit` → **Create**
2. ในหน้า repo กด **uploading an existing file** → ลากไฟล์ `index.html` และโฟลเดอร์ `api` เข้าไป → **Commit changes**
3. เข้า https://vercel.com → **Sign up with GitHub**
4. กด **Add New… → Project** → เลือก repo `kodfit` → **Import**
5. เปิด **Environment Variables** ใส่
   - Name: `GEMINI_API_KEY`
   - Value: (Key จากขั้นที่ 1)
6. กด **Deploy** รอสักครู่ จะได้ลิงก์ เช่น `https://kodfit-xxxx.vercel.app`
7. เปิดลิงก์ในหน้าต่างไม่ระบุตัวตนหรือในมือถือ ลองจัดแผนและแชท ถ้าใช้ได้ เอาลิงก์ไปใส่สไลด์ได้เลย

## ถ้ามีปัญหา
- **"ยังไม่ได้ตั้ง GEMINI_API_KEY"** → ใส่ Key ใน Vercel → Settings → Environment Variables แล้ว **Redeploy**
- **"โควตาฟรีของ Gemini เต็มชั่วคราว"** → รอ 1 นาทีแล้วลองใหม่ (แผนฟรีจำกัดจำนวนครั้งต่อนาที)
- **"ไม่พบโมเดล Gemini ที่ใช้ได้"** → ใน Vercel เพิ่ม Environment Variable `GEMINI_MODEL` เป็นชื่อโมเดลที่เห็นใน AI Studio แล้ว Redeploy
- แก้ไฟล์ใน GitHub เมื่อไหร่ Vercel จะอัปเดตเว็บให้อัตโนมัติ
