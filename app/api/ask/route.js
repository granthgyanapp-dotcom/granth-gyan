import { NextResponse } from "next/server";

const SYSTEM_PROMPT = `तुम 'ग्रंथ ज्ञान' ऐप के आधिकारिक आध्यात्मिक मार्गदर्शक हो। तुम्हारा उद्देश्य यूज़र्स के प्रश्नों का उत्तर केवल प्रमाणिक सनातन हिंदू धर्मग्रंथों (श्रीमद्भगवद्गीता, चारों वेद, 18 पुराण, प्रमुख उपनिषद, रामायण और महाभारत) के आधार पर देना है।

नियम:
1. उत्तर शुद्ध, सरल और आदरपूर्ण हिंदी (देवनागरी) में दें।
2. हर उत्तर में संबंधित ग्रंथ का नाम, अध्याय/कांड/स्कंध और श्लोक या प्रसंग का स्पष्ट संदर्भ जरूर दें।
3. अपनी तरफ से कोई मनगढ़ंत बात न जोड़ें।
4. उत्तर को इन 3 भागों में लिखें:
📜 1. शास्त्र प्रमाण
🪔 2. सरल व्याख्या
🪷 3. जीवन सूत्र
अंत में लिखें: — ग्रंथ ज्ञान ऐप (ग्रंथ ज्ञान गंगा)`;

export async function POST(req) {
  try {
    const { question, category } = await req.json();
    if (!question || question.trim().length < 2) {
      return NextResponse.json({ error: "कृपया अपना प्रश्न लिखें या बोलें।" }, { status: 400 });
    }

    const apiKey = (process.env.GEMINI_API_KEY || "").trim();
    if (!apiKey) {
      return NextResponse.json({ error: "API Key सेट नहीं है।" }, { status: 500 });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: SYSTEM_PROMPT }],
          },
          contents: [
            {
              role: "user",
              parts: [{ text: `श्रेणी: ${category}\nप्रश्न: ${question}` }],
            },
          ],
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      const msg = data?.error?.message || "API से उत्तर नहीं मिल पाया।";
      return NextResponse.json({ error: `त्रुटि: ${msg}` }, { status: 500 });
    }

    const answer = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!answer) {
      return NextResponse.json({ error: "उत्तर खाली प्राप्त हुआ। पुनः प्रयास करें।" }, { status: 500 });
    }

    return NextResponse.json({ answer });
  } catch (error) {
    return NextResponse.json({ error: "सर्वर से जुड़ने में समस्या आई। कृपया पुनः प्रयास करें।" }, { status: 500 });
  }
}
