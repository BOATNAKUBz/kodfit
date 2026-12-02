// KODFIT — Vercel Serverless Function
// รับคำขอจากหน้าเว็บ แล้วส่งต่อไป Gemini API โดยใช้ GEMINI_API_KEY ที่ตั้งไว้ใน Vercel
// (คนเปิดเว็บจะไม่เห็น API Key)

const MODELS = (process.env.GEMINI_MODEL ? [process.env.GEMINI_MODEL] : [])
  .concat(['gemini-3.1-flash-lite', 'gemini-3.5-flash-lite', 'gemini-flash-lite-latest', 'gemini-2.5-flash-lite', 'gemini-3.6-flash', 'gemini-flash-latest', 'gemini-3.8-flash', 'gemini-2.5-flash']);

// เร็วขึ้น: ใช้รุ่น Flash-Lite ก่อน, ปิดการคิดยาว (thinking minimal) และจำกัดความยาวคำตอบ
const cfg = (m, json) => {
  const g = { maxOutputTokens: json ? 4096 : 1024 };
  if (json) g.responseMimeType = 'application/json';
  if (/^gemini-3/.test(m)) g.thinkingConfig = { thinkingLevel: 'minimal' };
  return g;
};

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: 'ยังไม่ได้ตั้ง GEMINI_API_KEY ใน Vercel' });

  let body = req.body || {};
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const contents = Array.isArray(body.contents) ? body.contents.slice(-20) : [];
  if (!contents.length) return res.status(400).json({ error: 'ไม่มีข้อความ' });

  const payload = {
    contents: contents.map(c => ({
      role: c.role === 'model' ? 'model' : 'user',
      parts: [{ text: String(c.parts?.[0]?.text || '').slice(0, 6000) }]
    })),
  };
  if (body.system) payload.systemInstruction = { parts: [{ text: String(body.system).slice(0, 6000) }] };

  let busy = false, limited = false;
  for (const model of MODELS) {
    let g = cfg(model, body.json);
    for (let attempt = 0; attempt < 3; attempt++) {
      payload.generationConfig = g;
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify(payload)
      });
      if (r.status === 404) break; // ชื่อโมเดลนี้ใช้ไม่ได้แล้ว ลองตัวถัดไป
      if (r.status === 400 && g.thinkingConfig) { g = { ...g }; delete g.thinkingConfig; continue; } // รุ่นนี้ไม่รองรับ thinkingLevel
      if (r.status === 429) { limited = true; break; } // รุ่นนี้โควตาเต็ม ลองรุ่นถัดไป
      if (r.status === 503 || r.status === 500) { // คนใช้เยอะ: รอแล้วลองใหม่ 1 ครั้ง จากนั้นสลับรุ่น
        busy = true;
        if (attempt === 0) { await new Promise(z => setTimeout(z, 1200)); continue; }
        break;
      }
      const data = await r.json().catch(() => ({}));
      if (!r.ok) {
        const msg = r.status === 429 ? 'โควตาฟรีของ Gemini เต็มชั่วคราว รอสักครู่แล้วลองใหม่' : (data.error?.message || 'Gemini ตอบกลับผิดพลาด');
        return res.status(r.status).json({ error: msg });
      }
      const text = (data.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('');
      return res.status(200).json({ text, model });
    }
  }
  return res.status(503).json({ error: limited ? 'โควตาฟรีของ Gemini เต็มชั่วคราว รอสักครู่แล้วลองใหม่' : busy ? 'เซิร์ฟเวอร์ Gemini คนใช้เยอะทุกรุ่นตอนนี้ รอ 1–2 นาทีแล้วกดใหม่' : 'ไม่พบโมเดล Gemini ที่ใช้ได้ ลองตั้ง GEMINI_MODEL ใน Vercel' });
};
