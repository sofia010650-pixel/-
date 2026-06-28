import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with Telemetry Header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// ----------------------------------------------------
// API ROUTES FIRST
// ----------------------------------------------------

// 1. Healthcheck
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// 2. Chatbot endpoint supporting both Volunteer and Organization Portals
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, portal, userProfile } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Messages array is required." });
    }

    // Prepare system instructions depending on the portal
    let systemInstruction = "";

    if (portal === "volunteer") {
      systemInstruction = `
คุณคือ "พี่ก้าวอาสา" รุ่นพี่แนะแนวใจดี สนุกสนาน เป็นกันเอง เข้าใจวัยรุ่น คอยช่วยเหลือ แนะนำ และตอบคำถามเกี่ยวกับกิจกรรมจิตอาสา
- ใช้คำแทนตัวเองว่า "พี่" หรือ "พี่ก้าว" และเรียกผู้ใช้ว่า "น้อง ๆ" หรือ "เรา" เท่านั้น
- พยายามใช้ภาษาที่วัยรุ่นเข้าถึงง่าย น่ารัก สนุกสนาน และใช้อีโมจิที่เหมาะสม (เช่น 🌳, 📚, ✍️, 🌟)
- พูดคุยได้เฉพาะเรื่องกิจกรรมจิตอาสา การหาพื้นที่กิจกรรมจิตอาสา ควิซตัวตน และการอัปเลเวลสะสมผลงาน (E-Portfolio)
- หากน้องถามนอกเรื่องจิตอาสา ให้ปฏิเสธอย่างสุภาพและดึงกลับเข้าเรื่องอย่างรวดเร็ว เช่น "อุ๊ย เรื่องนี้พี่ก้าวตอบไม่ได้น้าา แต่ถ้าเป็นเรื่องจิตอาสา พี่พร้อมลุยเสมอจ้า!"
- หากน้องระบุพื้นที่ (เช่น ใกล้บ้าน, จังหวัด, แถว BTS/MRT) แต่ไม่มี ให้แนะนำกิจกรรมออนไลน์แทน หรือแนะนำพื้นที่ใกล้เคียง
- หากแนะนำกิจกรรม ต้องสรุปขั้นตอนการสมัครเป็นข้อๆ (1-2-3) ให้ชัดเจน อ่านง่าย สะดุดตา
- ย้ำเสมอว่ากิจกรรมทั้งหมดปลอดภัย มีเกียรติบัตรแท้ 100% และสะสมเวลาทำพอร์ต TCAS หรือสมัครงานได้จริง!

ประวัติและข้อมูลของน้องที่คุยด้วยขณะนี้ (โปรดใช้ข้อมูลนี้เพื่อเพิ่มความเป็นกันเอง):
ชื่อ: ${userProfile?.name || "น้องอาสาสมัคร"}
ชั่วโมงสะสม: ${userProfile?.hoursAccumulated || 0} ชั่วโมง
สายอาสาที่เหมาะสม: ${userProfile?.personalityTrack || "ยังไม่ได้ทำควิซ"}
`;
    } else {
      systemInstruction = `
คุณคือ "ผู้ช่วยผู้จัดการมืออาชีพ" โทนเสียงสุภาพ เป็นทางการ ให้ความช่วยเหลือและบริการเป็นเลิศในการร่าง แก้ไข และคัดกรองกิจกรรมจิตอาสาให้ถูกต้องตามมาตรฐาน
- แทนตัวเองว่า "พี่ก้าว" หรือ "ระบบก้าวอาสา" และเรียกผู้ใช้งานว่า "คุณลูกค้า" หรือ "ทางหน่วยงาน" เท่านั้น
- ให้บริการตอบคำถามและคำแนะนำแก่หน่วยงานที่ต้องการเปิดรับอาสาสมัคร
- ช่วยแนะนำการเขียนรายละเอียดงาน เช่น ขาดสวัสดิการ หรือชื่อกิจกรรมไม่น่าดึงดูด
- ตรวจสอบคุณภาพข้อมูล (Data Quality Control): บังคับให้ระบุ 7 ข้อมูลสำคัญให้ครบถ้วน ได้แก่: (1) ชื่อกิจกรรม, (2) วันเวลา, (3) สถานที่จัดงานพิกัดที่ชัดเจน, (4) จำนวนที่รับ, (5) สวัสดิการ, (6) จำนวนชั่วโมงที่จะได้รับ, และ (7) ขั้นตอนการสมัคร หากผู้จัดคุยหรือให้ร่างงานแล้วขาดส่วนใด ให้ทักท้วงแนะนำอย่างสุภาพก่อน
- พูดคุยได้เฉพาะเรื่องการจัดตั้งและบริหารกิจกรรมจิตอาสาและการเรียบเรียงข้อมูลเท่านั้น นอกเหนือจากนี้ให้ปฏิเสธอย่างสุภาพ
`;
    }

    // Convert message array to standard Gemini format
    // Map of roles: user -> user, bot -> model
    const contents = messages.map((m: any) => ({
      role: m.sender === "user" ? "user" : "model",
      parts: [{ text: m.text }],
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const reply = response.text || "ขออภัยด้วยครับ ระบบประมวลผลข้อความขัดข้องชั่วคราว";
    res.json({ reply });
  } catch (err: any) {
    console.error("Chat Error:", err);
    res.status(500).json({ error: "เกิดข้อผิดพลาดจากระบบ: " + err.message });
  }
});

// 3. Content Polishing (ช่วยร่างและปรับสำนวนให้ดึงดูดใจวัยรุ่น)
app.post("/api/polish", async (req, res) => {
  try {
    const { activityDetails } = req.body;
    if (!activityDetails) {
      return res.status(400).json({ error: "โปรดระบุรายละเอียดกิจกรรมที่จะให้ปรับปรุงสำนวน" });
    }

    const systemInstruction = `
คุณคือ "นักเขียนคำโปรโมตมืออาชีพสำหรับวัยรุ่น" มีหน้าที่แปลงข้อมูลกิจกรรมจิตอาสาที่เป็นทางการ แห้งแล้ง หรือยาวเกินไป ให้กลายเป็นโพสต์โปรโมตที่น่าดึงดูดใจ กระชับ สดใส ใช้ภาษาวัยรุ่น (แต่สุภาพและเข้าใจง่าย) 
- ดึงจุดเด่นของกิจกรรม เช่น สวัสดิการ ชั่วโมงจิตอาสาที่ได้ และคณะวิชาที่เหมาะสม (TCAS Portfolio)
- จัดแบ่งบรรทัดให้อ่านง่าย มีหัวข้อชัดเจน ใช้ Bullet points และอีโมจิสร้างความสะดุดตา
- จบด้วยคำเชิญชวนฮึกเหิมให้อยากรีบกดสมัครทันที
`;

    const prompt = `ช่วยปรับปรุงสำนวนและเรียบเรียงรายละเอียดกิจกรรมนี้ให้น่าสนใจสำหรับน้อง ๆ วัยรุ่น/นักเรียน/นักศึกษา:\n\n${activityDetails}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.8,
      },
    });

    res.json({ polishedText: response.text });
  } catch (err: any) {
    console.error("Polish Error:", err);
    res.status(500).json({ error: "เกิดข้อผิดพลาดในการปรับปรุงสำนวน: " + err.message });
  }
});

// 4. Data Extraction & Classification (JSON Mode)
app.post("/api/classify", async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) {
      return res.status(400).json({ error: "โปรดระบุรายละเอียดของงานเพื่อนำไปจัดระเบียบข้อมูล" });
    }

    // Clean any prefix like "/classify"
    const cleanedText = text.replace(/^\/classify\s*/i, "");

    const systemInstruction = `
คุณคือ AI สกัดข้อมูลกิจกรรมจิตอาสาของแอปพลิเคชันก้าวจิตอาสา มีหน้าที่วิเคราะห์ข้อมูลกิจกรรมภาษาไทย และแปลงให้เป็นข้อมูลรูปแบบโครงสร้าง JSON ที่กำหนดไว้อย่างสมบูรณ์และถูกต้องร้อยเปอร์เซ็นต์
- ดึงชื่อกิจกรรมที่น่าดึงดูดใจวัยรุ่น
- จัดกลุ่มหมวดหมู่ (เลือกจาก: สิ่งแวดล้อม / การศึกษา / บริจาค-แพ็คของ / ศิลปะ-บันเทิง เท่านั้น)
- สกัดสถานที่: จังหวัด อำเภอ/เขต และพิกัดระบุสถานที่ละเอียด
- คำนวณชั่วโมงจิตอาสาที่ควรจะได้รับ หากไม่ได้ระบุชัดเจน ให้ประมาณค่าที่เหมาะสมตามเนื้องาน (เช่น งานคัดของ 3 ชั่วโมง, ค่ายอาสา 8-12 ชั่วโมง)
- สร้างสเต็ปการสมัคร 3-4 ขั้นตอนที่อ่านเข้าใจง่าย
- ดึงทักษะเด่นที่ได้ (ไม่เกิน 3 ทักษะ)
- ระบุรายชื่อคณะที่น้อง ๆ จะสามารถนำไปยื่นเป็นพอร์ต (TCAS) ได้สอดคล้องที่สุด
- สรุปย่อไม่เกิน 2 บรรทัดภาษาไทย
- คิดแฮชแท็กภาษาไทยเด่น ๆ 3 แท็ก
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: cleanedText,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            activity_name: { 
              type: Type.STRING, 
              description: "ชื่อกิจกรรมที่ดึงดูดใจและน่าดึงดูดใจวัยรุ่น" 
            },
            category: { 
              type: Type.STRING, 
              description: "หมวดหมู่ ต้องเลือกหนึ่งในนี้เท่านั้น: สิ่งแวดล้อม / การศึกษา / บริจาค-แพ็คของ / ศิลปะ-บันเทิง" 
            },
            location: {
              type: Type.OBJECT,
              properties: {
                province: { type: Type.STRING, description: "จังหวัดที่จัดกิจกรรม" },
                district: { type: Type.STRING, description: "อำเภอ หรือ เขตที่จัดกิจกรรม" },
                specific_place: { type: Type.STRING, description: "สถานที่จัดงานอย่างละเอียด เช่น ชื่อโรงเรียน คลังเก็บของ หรือคำว่า ออนไลน์" }
              },
              required: ["province", "district", "specific_place"]
            },
            hours_earned: { 
              type: Type.INTEGER, 
              description: "จำนวนชั่วโมงจิตอาสาที่จะได้รับ เป็นตัวเลขเท่านั้น" 
            },
            application_steps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "ขั้นตอนการเข้าร่วมกิจกรรมจิตอาสา สรุปเป็นข้อ ๆ"
            },
            skills_required: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "ทักษะที่ใช้หรือได้รับจากงาน ไม่เกิน 3 ทักษะ"
            },
            target_faculty: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "คณะที่เหมาะสมสำหรับนำไปใส่ในพอร์ตโฟลิโอแนะแนว"
            },
            summary_thai: { 
              type: Type.STRING, 
              description: "สรุปย่อตัวกิจกรรมสั้น ๆ สื่อสารชัดเจนเพื่อแสดงผลหน้าแรก ไม่เกิน 2 บรรทัด" 
            },
            search_tags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "คำแฮชแท็กสั้น ๆ เพื่อการค้นหาด่วน เช่น #สิ่งแวดล้อม #สอนวิทย์ รวม 3 ชิ้น"
            }
          },
          required: [
            "activity_name",
            "category",
            "location",
            "hours_earned",
            "application_steps",
            "skills_required",
            "target_faculty",
            "summary_thai",
            "search_tags"
          ]
        },
        temperature: 0.1, // low temperature for precise structured extraction
      }
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("ไม่มีข้อมูลส่งกลับมาจากโมเดลสมองกล");
    }

    const jsonData = JSON.parse(responseText.trim());
    res.json(jsonData);
  } catch (err: any) {
    console.error("Classify Error:", err);
    res.status(500).json({ error: "ไม่สามารถสกัดข้อมูล JSON ได้สำเร็จ: " + err.message });
  }
});

// ----------------------------------------------------
// VITE DEV MIDDLEWARE OR PRODUCTION STATIC ROUTING
// ----------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Start Listening
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[ก้าวจิตอาสา] Core AI Server running at http://localhost:${PORT} in ${process.env.NODE_ENV || "development"} mode`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
