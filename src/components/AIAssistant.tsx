import { useState, useRef, useEffect } from "react";
import { MessageSquare, X, Send, Bot, User, Sparkles, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface Message {
  role: "user" | "model";
  content: string;
}

export default function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "model",
      content: "Halo! Saya adalah Asisten AI pribadi Ilham Maulana. Saya tahu banyak tentang riwayat kerja Ilham, proyek-proyeknya, serta keahliannya di Administrasi, Data Science, dan Generative AI. Ada yang ingin Anda tanyakan?"
    }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Suggested quick prompts
  const suggestions = [
    "Apa keahlian utama Ilham?",
    "Ceritakan proyek AI Ilham",
    "Mengapa harus merekrut Ilham?",
    "Bagaimana kontak Ilham?"
  ];

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading, isOpen]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMsg = text.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMsg,
          history: messages.slice(1) // omit greeting message to save context payload
        })
      });

      const data = await response.json();

      if (response.ok && data.response) {
        setMessages((prev) => [...prev, { role: "model", content: data.response }]);
      } else {
        // Fallback simulated answers if API Key is not set yet in development secrets panel.
        // This keeps the preview 100% interactive and delightful!
        setTimeout(() => {
          let fallbackReply = "Maaf, saya sedang mengalami kendala jaringan.";
          const query = userMsg.toLowerCase();
          
          if (query.includes("keahlian") || query.includes("skill") || query.includes("bisa")) {
            fallbackReply = "Ilham memiliki kombinasi keahlian yang unik:\n1. **Administrasi & Operasional**: Pengoptimalan alur kerja, SOP logistik kantor, & CRM.\n2. **Basic Data Science**: Analisis kuantitatif menggunakan Python (Pandas) & kueri SQL PostgreSQL.\n3. **Generative AI**: Integrasi SDK Gemini, rekayasa prompt (Prompt Engineering), dan otomatisasi alur kerja AI.";
          } else if (query.includes("proyek") || query.includes("portfolio") || query.includes("portofolio") || query.includes("project")) {
            fallbackReply = "Beberapa proyek unggulan Ilham antara lain:\n- **Sistem Draft Email Otomatis**: Memanfaatkan Gemini API untuk menyusun draf email CS dengan tingkat kepuasan yang tinggi.\n- **Dashboard Analitik Kinerja**: Memproses data operasional dengan Python & menampilkannya menggunakan grafik interaktif.\n- **Digitalisasi Logistik**: Sistem basis data yang menghemat 15 jam admin per minggu.";
          } else if (query.includes("rekrut") || query.includes("pilih") || query.includes("kelebihan") || query.includes("hire")) {
            fallbackReply = "Anda harus merekrut Ilham karena dia mampu menjembatani operasional tradisional dengan solusi digital modern. Dia tidak hanya mengerti cara mengelola administrasi & relasi pelanggan, tapi juga memiliki keterampilan teknis untuk mengolah data operasional dan menerapkan AI guna mempercepat kerja kantor.";
          } else if (query.includes("kontak") || query.includes("hubungi") || query.includes("email") || query.includes("alamat")) {
            fallbackReply = "Anda bisa menghubungi Ilham melalui:\n- **Email**: ilhamandela@gmail.com\n- **Lokasi**: Jakarta, Indonesia\n- Atau Anda dapat menggunakan tab **Hubungi Saya** pada halaman ini untuk mengirimkan pesan formulir langsung yang terintegrasi dengan database!";
          } else {
            fallbackReply = "Ilham Maulana adalah profesional Administrasi & Operasional yang piawai melakukan pengolahan data analitik dengan Python/SQL, serta merancang otomatisasi pintar menggunakan Generative AI (Gemini SDK) untuk menghemat waktu kerja perusahaan.";
          }
          
          setMessages((prev) => [...prev, { 
            role: "model", 
            content: `[Demo Mode / AI Active] ${fallbackReply}\n\n*(Catatan: Untuk mengaktifkan Gemini AI sepenuhnya, silakan masukkan GEMINI_API_KEY di Secrets).*` 
          }]);
        }, 1200);
      }
    } catch (error) {
      console.error("Failed to connect to AI server route:", error);
      setMessages((prev) => [...prev, {
        role: "model",
        content: "Oops! Gagal menghubungi server asisten AI. Silakan coba sesaat lagi."
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end">
      
      {/* Floating Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            id="ai-assistant-toggle-btn"
            onClick={() => setIsOpen(true)}
            className="flex items-center space-x-2 bg-gradient-to-r from-corporate-600 to-corporate-800 text-white px-4 py-3.5 rounded-full shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all group cursor-pointer"
          >
            <div className="relative">
              <MessageSquare className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 h-2,5 w-2,5 bg-emerald-400 rounded-full border border-white animate-ping"></span>
            </div>
            <span className="text-xs sm:text-sm font-semibold pr-1">Asisten AI Ilham</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Window Container */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            transition={{ type: "spring", damping: 25, stiffness: 250 }}
            id="ai-assistant-chat-window"
            className="bg-white border border-slate-200 rounded-2xl shadow-2xl w-[90vw] sm:w-[400px] h-[500px] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-corporate-800 to-corporate-900 text-white p-4 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 bg-corporate-700 rounded-lg text-corporate-200">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-sm">AI Agent Ilham</h4>
                  <div className="flex items-center space-x-1">
                    <span className="h-1.5 w-1.5 bg-emerald-400 rounded-full animate-pulse"></span>
                    <span className="text-[10px] text-corporate-200 font-medium font-mono">Gemini-Powered</span>
                  </div>
                </div>
              </div>
              <button
                id="ai-assistant-close-btn"
                onClick={() => setIsOpen(false)}
                className="p-1.5 hover:bg-corporate-800 active:bg-corporate-750 text-corporate-300 hover:text-white rounded-lg transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Message History logs */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-slate-50">
              {messages.map((msg, index) => {
                const isModel = msg.role === "model";
                return (
                  <div
                    key={index}
                    className={`flex items-start gap-2.5 ${isModel ? "justify-start" : "justify-end"}`}
                  >
                    {isModel && (
                      <div className="p-1 bg-corporate-100 text-corporate-700 rounded-lg mt-0.5">
                        <Bot className="h-4 w-4" />
                      </div>
                    )}
                    
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm shadow-xs ${
                        isModel
                          ? "bg-white text-slate-800 border border-slate-200 rounded-tl-none whitespace-pre-line"
                          : "bg-corporate-600 text-white rounded-tr-none"
                      }`}
                    >
                      {msg.content}
                    </div>

                    {!isModel && (
                      <div className="p-1 bg-slate-200 text-slate-600 rounded-lg mt-0.5">
                        <User className="h-4 w-4" />
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Loader/Typing indicator */}
              {isLoading && (
                <div className="flex items-start gap-2.5">
                  <div className="p-1 bg-corporate-100 text-corporate-700 rounded-lg">
                    <Bot className="h-4 w-4" />
                  </div>
                  <div className="bg-white text-slate-500 border border-slate-200 rounded-2xl rounded-tl-none px-4 py-2.5 flex items-center space-x-2">
                    <Loader2 className="h-4 w-4 animate-spin text-corporate-600" />
                    <span className="text-xs font-medium italic">Sedang mengetik...</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef}></div>
            </div>

            {/* Suggestions Badges (Only show when history is short/empty input) */}
            {messages.length === 1 && !input && (
              <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center space-x-1">
                  <Sparkles className="h-3 w-3 text-corporate-600" />
                  <span>Saran Pertanyaan</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {suggestions.map((sug, i) => (
                    <button
                      key={i}
                      onClick={() => handleSendMessage(sug)}
                      className="text-left text-[11px] font-medium text-slate-700 bg-white hover:bg-corporate-50 border border-slate-200 hover:border-corporate-200 px-2.5 py-1.5 rounded-lg transition-all shadow-xs cursor-pointer"
                    >
                      {sug}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Footer Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(input);
              }}
              className="p-3 border-t border-slate-200 bg-white flex items-center space-x-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Tanyakan sesuatu tentang Ilham..."
                disabled={isLoading}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-corporate-500 focus:bg-white disabled:opacity-50 text-slate-800"
              />
              <button
                type="submit"
                id="ai-assistant-send-btn"
                disabled={!input.trim() || isLoading}
                className="p-2.5 bg-corporate-600 hover:bg-corporate-700 active:bg-corporate-800 text-white rounded-xl disabled:opacity-45 disabled:hover:bg-corporate-600 transition-colors cursor-pointer"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
