"use client";
import { useState, useEffect, useRef } from "react";

export default function Home() {
  const [question, setQuestion] = useState("");
  const [category, setCategory] = useState("श्रीमद्भगवद्गीता");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const [voiceName, setVoiceName] = useState("Charon");
  const [freeLeft, setFreeLeft] = useState(5);
  const audioRef = useRef(null);

  const categories = ["श्रीमद्भगवद्गीता", "वेद एवं उपनिषद", "पुराण एवं इतिहास", "रामायण व महाभारत", "दैनिक जीवन समाधान"];

  useEffect(() => {
    const saved = localStorage.getItem("granth_free_left");
    if (saved !== null) setFreeLeft(Number(saved));
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.getVoices();
    }
  }, []);

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
    setAudioLoading(false);
  };

  const startVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("आपके ब्राउज़र में बोलकर पूछने की सुविधा उपलब्ध नहीं है। कृपया टाइप करें।");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "hi-IN";
    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onresult = (e) => {
      setQuestion(e.results[0][0].transcript);
    };
    recognition.start();
  };

  const handleAsk = async () => {
    if (!question.trim()) return;
    if (freeLeft <= 0) {
      alert("आपके आज के 5 निःशुल्क प्रश्न पूरे हो गए हैं। असीमित प्रश्नों के लिए प्रीमियम सदस्यता लें या कल पुनः प्रयास करें।");
      return;
    }
    stopAudio();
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
        const updated = freeLeft - 1;
        setFreeLeft(updated);
        localStorage.setItem("granth_free_left", String(updated));
      } else {
        setAnswer(data.error || "उत्तर लाने में समस्या आई। कृपया पुनः प्रयास करें।");
      }
    } catch {
      setAnswer("नेटवर्क त्रुटि। कृपया अपना इंटरनेट जांचें।");
    } finally {
      setLoading(false);
    }
  };

  const fallbackBrowserSpeak = (text, selectedVoice) => {
    if (!("speechSynthesis" in window)) return;
    const cleanText = text
      .replace(/[*#_>`~-]/g, " ")
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, " ")
      .replace(/\s+/g, " ")
      .trim();

    const isMale = selectedVoice === "Charon" || selectedVoice === "Fenrir";
    const voices = window.speechSynthesis.getVoices();
    const hiVoices = voices.filter((v) => v.lang.toLowerCase().includes("hi"));

    let chosenVoice = null;
    if (isMale) {
      chosenVoice =
        hiVoices.find((v) => /male|hemant|madhur|ravi|prabhat|hi-in-x-hie|hi-in-x-hid/i.test(v.name)) ||
        (hiVoices.length > 1 ? hiVoices[1] : hiVoices[0]);
    } else {
      chosenVoice =
        hiVoices.find((v) => /female|swara|kalpana|lekha|hi-in-x-hia|hi-in-x-hic/i.test(v.name)) ||
        hiVoices[0];
    }

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = "hi-IN";
    if (chosenVoice) utterance.voice = chosenVoice;
    utterance.rate = isMale ? 0.82 : 0.88;
    utterance.pitch = isMale ? 0.72 : 1.08;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const toggleSpeak = async () => {
    if (speaking || audioLoading) {
      stopAudio();
      return;
    }

    setAudioLoading(true);
    try {
      const res = await fetch("/api/speak", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: answer, voiceName }),
      });

      if (!res.ok) {
        setAudioLoading(false);
        fallbackBrowserSpeak(answer, voiceName);
        return;
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audioRef.current = audio;

      audio.onended = () => {
        setSpeaking(false);
        URL.revokeObjectURL(url);
      };
      audio.onerror = () => {
        setSpeaking(false);
        URL.revokeObjectURL(url);
      };

      setAudioLoading(false);
      setSpeaking(true);
      await audio.play();
    } catch {
      setAudioLoading(false);
      fallbackBrowserSpeak(answer, voiceName);
    }
  };

  return (
    <div style={{ maxWidth: 650, margin: "0 auto", padding: 16 }}>
      {/* हेडर */}
      <header style={{ textAlign: "center", padding: "18px 10px", background: "linear-gradient(135deg, #b83b00, #e65c00)", color: "#fff", borderRadius: 16, boxShadow: "0 4px 12px rgba(184,59,0,0.25)" }}>
        <h1 style={{ margin: 0, fontSize: 26 }}>🕉️ ग्रंथ ज्ञान</h1>
        <p style={{ margin: "6px 0 0", fontSize: 13, opacity: 0.95 }}>प्रस्तुति: ग्रंथ ज्ञान गंगा • शास्त्रों का सटीक मार्ग</p>
        <div style={{ marginTop: 10, display: "inline-block", background: "rgba(255,255,255,0.2)", padding: "4px 12px", borderRadius: 20, fontSize: 12 }}>
          निःशुल्क प्रश्न शेष: <b>{freeLeft}/5</b>
        </div>
      </header>

      {/* ग्रंथ श्रेणी चयन */}
      <div style={{ display: "flex", gap: 8, overflowX: "auto", padding: "14px 2px" }}>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            style={{
              padding: "8px 14px",
              borderRadius: 20,
              border: category === cat ? "none" : "1px solid #d9b38c",
              background: category === cat ? "#b83b00" : "#fff",
              color: category === cat ? "#fff" : "#5c2b00",
              fontWeight: "bold",
              fontSize: 13,
              whiteSpace: "nowrap",
              cursor: "pointer",
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* प्रश्न बॉक्स */}
      <div style={{ background: "#fff", padding: 16, borderRadius: 16, boxShadow: "0 2px 10px rgba(0,0,0,0.06)" }}>
        <textarea
          rows={3}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="अपना प्रश्न लिखें या नीचे माइक दबाकर बोलें... (जैसे: मन की शांति कैसे पाएं?)"
          style={{ width: "100%", border: "1px solid #e0c3a3", borderRadius: 12, padding: 12, fontSize: 16, boxSizing: "border-box", outline: "none" }}
        />

        <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
          <button
            onClick={startVoiceInput}
            style={{
              flex: 1,
              padding: "12px",
              borderRadius: 12,
              border: "1px solid #b83b00",
              background: listening ? "#ffe0cc" : "#fff7f0",
              color: "#b83b00",
              fontWeight: "bold",
              fontSize: 15,
              cursor: "pointer",
            }}
          >
            {listening ? "🎙️ सुन रहा हूँ..." : "🎤 बोलकर पूछें"}
          </button>

          <button
            onClick={handleAsk}
            disabled={loading}
            style={{
              flex: 2,
              padding: "12px",
              borderRadius: 12,
              border: "none",
              background: "#d34800",
              color: "#fff",
              fontWeight: "bold",
              fontSize: 16,
              cursor: "pointer",
            }}
          >
            {loading ? "⏳ शास्त्रों में खोज जारी..." : "उत्तर प्राप्त करें ✨"}
          </button>
        </div>
      </div>

      {/* उत्तर कार्ड */}
      {answer && (
        <div style={{ marginTop: 18, background: "#fff", padding: 18, borderRadius: 16, borderLeft: "5px solid #d34800", boxShadow: "0 3px 12px rgba(0,0,0,0.08)" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <span style={{ fontWeight: "bold", color: "#b83b00", fontSize: 15 }}>📖 शास्त्र समाधान</span>
            <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <select
                value={voiceName}
                onChange={(e) => {
                  stopAudio();
                  setVoiceName(e.target.value);
                }}
                style={{ padding: "5px 8px", borderRadius: 12, border: "1px solid #d9b38c", fontSize: 12, background: "#fff7f0", color: "#5c2b00" }}
              >
                <option value="Charon">🎙️ कथावाचक (पुरुष)</option>
                <option value="Kore">🎙️ सौम्य वाणी (स्त्री)</option>
                <option value="Aoede">🎙️ मधुर वाणी (स्त्री)</option>
                <option value="Fenrir">🎙️ गंभीर वाणी (पुरुष)</option>
              </select>
              <button
                onClick={toggleSpeak}
                style={{
                  padding: "6px 14px",
                  borderRadius: 20,
                  border: "none",
                  background: speaking ? "#b00020" : "#2e7d32",
                  color: "#fff",
                  fontSize: 13,
                  fontWeight: "bold",
                  cursor: "pointer",
                }}
              >
                {audioLoading ? "⏳ आवाज़ बन रही है..." : speaking ? "⏹️ रोकें" : "🔊 बोलकर सुनें"}
              </button>
            </div>
          </div>
          <div style={{ whiteSpace: "pre-line", lineHeight: 1.75, fontSize: 16, color: "#222" }}>
            {answer}
          </div>
        </div>
      )}

      {/* विज्ञापन स्थान (Google AdSense / AdMob के लिए तैयार) */}
      <div style={{ marginTop: 22, padding: 14, textAlign: "center", background: "#f2e6d8", borderRadius: 12, border: "1px dashed #c49a6c", fontSize: 12, color: "#7a5230" }}>
        विज्ञापन स्थान (Google AdSense / AdMob Banner)
      </div>
    </div>
  );
}
