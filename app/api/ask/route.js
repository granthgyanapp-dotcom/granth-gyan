import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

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

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      systemInstruction: SYSTEM_PROMPT,
    });

    const result = await model.generateContent(`श्रेणी: ${category}\nप्रश्न: ${question}`);
    return NextResponse.json({ answer: result.response.text() });
  } catch (error) {
    return NextResponse.json({ error: "उत्तर लाने में समस्या आई। कृपया पुनः प्रयास करें।" }, { status: 500 });
  }
}
