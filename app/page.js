"use client";
import { useState, useRef } from "react";

export default function Home() {
  const [question, setQuestion] = useState("");
  const [category, setCategory] = useState("श्रीमद्भगवद्गीता");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [freeCount, setFreeCount] = useState(5);
  const recognitionRef = useRef(null);

  const categories = ["श्रीमद्भगवद्गीता", "वेद एवं उपनिषद", "पुराण एवं इतिहास", "जीवन समाधान"];

  const askQuestion = async () => {
    if (!question.trim()) return;
    if (freeCount <= 0) {
      alert("आपके आज के 5 निःशुल्क प्रश्न पूरे हो गए हैं। प्रीमियम प्लान जल्द आ रहा है!");
      return;
    }
    stopSpeaking();
    setLoading(true);
    setAnswer("");

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, category }),
      });
      const data = await res.json();
      if (data.answer) {
        setAnswer(data.answer);
        setFreeCount((prev) => prev - 1);
      } else {
        setAnswer(data.error || "कोई त्रुटि हुई।");
      }
    } catch {
      setAnswer("इंटरनेट या सर्वर से जुड़ने में समस्या आई।");
    } finally {
      setLoading(false);
    }
  };

  const speakAnswer = () => {
    if (!answer) return;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const cleanText = answer.replace(/[*#📜🪔🪷—]/g, "");
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = "hi-IN";
      utterance.rate = 0.95;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    } else {
      alert("आपके ब्राउज़र में बोलकर सुनने की सुविधा उपलब्ध नहीं है।");
    }
  };

  const stopSpeaking = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("आपके ब्राउज़र में माइक से बोलने की सुविधा सपोर्ट नहीं कर रही।");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "hi-IN";
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setQuestion(transcript);
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    recognition.start();
  };

  return (
    <div style={{ maxWidth: "680px", margin: "0 auto", padding: "16px" }}>
      <header style={{ background: "linear-gradient(135deg, #D9531E, #B83B0B)", color: "#FFF", padding: "20px", borderRadius: "16px", textAlign: "center", boxShadow: "0 4px 12px rgba(217,83,30,0.25)" }}>
        <h1 style={{ margin: "0 0 6px 0", fontSize: "26px" }}>🕉️ ग्रंथ ज्ञान</h1>
        <p style={{ margin: 0, fontSize: "14px", opacity: 0.95 }}>प्रस्तुति: ग्रंथ ज्ञान गंगा • शास्त्रों का सटीक मार्ग</p>
        <div style={{ marginTop: "10px", display: "inline-block", background: "rgba(255,255,255,0.2)", padding: "4px 12px", borderRadius: "20px", fontSize: "13px" }}>
          निःशुल्क प्रश्न शेष: <strong>{freeCount}/5</strong>
        </div>
      </header>

      <div style={{ display: "flex", gap: "8px", overflowX: "auto", padding: "14px 0" }}>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            style={{
              padding: "8px 14px",
              borderRadius: "20px",
              border: category === cat ? "2px solid #D9531E" : "1px solid #E2C6A8",
              background: category === cat ? "#D9531E" : "#FFF",
              color: category === cat ? "#FFF" : "#5A381E",
              fontWeight: "600",
              whiteSpace: "nowrap",
              cursor: "pointer",
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      <div style={{ background: "#FFF", padding: "16px", borderRadius: "16px", border: "1px solid #EBD5BD", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
        <textarea
          rows={3}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="अपना प्रश्न यहाँ लिखें या नीचे माइक दबाकर बोलें... (जैसे: मन की शांति कैसे पाएं?)"
          style={{ width: "100%", border: "none", outline: "none", fontSize: "16px", resize: "none", fontFamily: "inherit", boxSizing: "border-box" }}
        />
        <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
          <button
            onClick={startListening}
            style={{ flex: 1, padding: "12px", borderRadius: "12px", border: "1px solid #D9531E", background: isListening ? "#FFE4D6" : "#FFF8F0", color: "#D9531E", fontWeight: "bold", fontSize: "15px", cursor: "pointer" }}
          >
            {isListening ? "🎙️ सुन रहा हूँ..." : "🎤 बोलकर पूछें"}
          </button>
          <button
            onClick={askQuestion}
            disabled={loading}
            style={{ flex: 2, padding: "12px", borderRadius: "12px", border: "none", background: "#D9531E", color: "#FFF", fontWeight: "bold", fontSize: "16px", cursor: "pointer" }}
          >
            {loading ? "शास्त्रों में खोज रहे हैं..." : "उत्तर प्राप्त करें ✨"}
          </button>
        </div>
      </div>

      {answer && (
        <div style={{ marginTop: "20px", background: "#FFF", padding: "20px", borderRadius: "16px", border: "2px solid #F2C99E", boxShadow: "0 4px 14px rgba(0,0,0,0.06)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px", borderBottom: "1px solid #F3E2D0", paddingBottom: "10px" }}>
            <span style={{ fontWeight: "bold", color: "#B83B0B" }}>📖 शास्त्र समाधान</span>
            {!isSpeaking ? (
              <button
                onClick={speakAnswer}
                style={{ background: "#1E7E34", color: "#FFF", border: "none", padding: "8px 16px", borderRadius: "20px", fontWeight: "bold", fontSize: "14px", cursor: "pointer" }}
              >
                🔊 बोलकर सुनें
              </button>
            ) : (
              <button
                onClick={stopSpeaking}
                style={{ background: "#C82333", color: "#FFF", border: "none", padding: "8px 16px", borderRadius: "20px", fontWeight: "bold", fontSize: "14px", cursor: "pointer" }}
              >
                ⏹️ रोकें
              </button>
            )}
          </div>
          <div style={{ whiteSpace: "pre-wrap", lineHeight: "1.75", fontSize: "16px" }}>{answer}</div>
        </div>
      )}

      <div style={{ marginTop: "24px", padding: "12px", background: "#F5E6D3", borderRadius: "10px", textAlign: "center", fontSize: "12px", color: "#7A583B", border: "1px dashed #C9A682" }}>
        विज्ञापन स्थान (Google AdSense / AdMob Banner)
      </div>
    </div>
  );
}
