import { useState, FormEvent } from "react";
import { Mail, Phone, MapPin, Send, CheckCircle2, MessageSquare } from "lucide-react";
import { portfolioService } from "../supabaseClient";
import { Profile } from "../types";

interface ContactSectionProps {
  profile: Profile;
}

export default function ContactSection({ profile }: ContactSectionProps) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;

    setIsSubmitting(true);
    setError(null);

    try {
      await portfolioService.sendMessage({
        name: formData.name,
        email: formData.email,
        subject: formData.subject || "No Subject",
        message: formData.message
      });
      setIsSuccess(true);
      setFormData({ name: "", email: "", subject: "", message: "" });
      setTimeout(() => setIsSuccess(false), 5000);
    } catch (e: any) {
      setError(e.message || "Gagal mengirimkan pesan. Silakan coba kembali.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact-section" className="py-20 bg-slate-50 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Title */}
        <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
          <h2 className="text-3xl sm:text-4xl font-display font-extrabold text-slate-900 tracking-tight">
            Hubungi Saya
          </h2>
          <div className="h-1 w-12 bg-corporate-600 mx-auto rounded-full"></div>
          <p className="text-slate-500 text-sm sm:text-base">
            Silakan kirimkan pesan, tanggapan, tawaran kerja, maupun diskusi kolaborasi melalui formulir di bawah ini.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Column 1: Contact info card */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-xs space-y-6">
              <h3 className="font-display font-bold text-xl text-slate-950">Informasi Kontak</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Ada proyek menarik yang butuh dianalisis datanya atau butuh dikoordinasikan administrasinya? Hubungi saya kapan saja. Saya akan merespons dalam waktu 24 jam.
              </p>

              <div className="h-px bg-slate-100"></div>

              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-corporate-50 text-corporate-700 rounded-xl border border-corporate-100">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-slate-400 text-xs font-semibold block uppercase tracking-wider">Email Utama</span>
                    <a href={`mailto:${profile.email}`} className="text-slate-900 font-medium text-sm sm:text-base hover:text-corporate-700 transition-colors">
                      {profile.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-corporate-50 text-corporate-700 rounded-xl border border-corporate-100">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-slate-400 text-xs font-semibold block uppercase tracking-wider">Telepon</span>
                    <span className="text-slate-900 font-medium text-sm sm:text-base">
                      {profile.phone}
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-corporate-50 text-corporate-700 rounded-xl border border-corporate-100">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-slate-400 text-xs font-semibold block uppercase tracking-wider">Lokasi Domisili</span>
                    <span className="text-slate-900 font-medium text-sm sm:text-base">
                      {profile.location}
                    </span>
                  </div>
                </div>
              </div>

              <div className="h-px bg-slate-100"></div>

              <div className="pt-2">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Profil Profesional Eksternal</h4>
                <div className="flex items-center space-x-3">
                  <a
                    href={profile.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition-all"
                  >
                    LinkedIn Profile
                  </a>
                  <a
                    href={profile.github}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition-all"
                  >
                    GitHub Code
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Column 2: Interactive Form */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-xs">
              
              {isSuccess ? (
                <div className="py-12 flex flex-col items-center text-center space-y-4">
                  <div className="h-16 w-16 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 shadow-inner">
                    <CheckCircle2 className="h-10 w-10 animate-bounce" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-display font-extrabold text-xl text-slate-950">Pesan Berhasil Terkirim!</h3>
                    <p className="text-slate-500 text-sm max-w-sm">
                      Terima kasih sudah menghubungi saya. Pesan Anda telah terekam di database dan saya akan segera menghubungi Anda kembali.
                    </p>
                  </div>
                  <button
                    onClick={() => setIsSuccess(false)}
                    className="px-5 py-2 border border-slate-200 rounded-lg text-xs font-bold hover:bg-slate-50"
                  >
                    Kirim Pesan Lainnya
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Nama Lengkap *</label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Masukkan nama Anda"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-corporate-500 focus:bg-white transition-all"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Alamat Email *</label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="nama@perusahaan.com"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-corporate-500 focus:bg-white transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Subjek / Perihal</label>
                    <input
                      type="text"
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      placeholder="e.g. Penawaran Proyek Otomasi AI"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-corporate-500 focus:bg-white transition-all"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Isi Pesan Anda *</label>
                    <textarea
                      required
                      rows={5}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Tuliskan isi pesan Anda secara lengkap..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-corporate-500 focus:bg-white transition-all resize-none"
                    ></textarea>
                  </div>

                  {error && (
                    <p className="text-xs text-rose-600 font-medium">{error}</p>
                  )}

                  <button
                    type="submit"
                    id="contact-submit-btn"
                    disabled={isSubmitting}
                    className="flex items-center justify-center space-x-2 w-full sm:w-auto px-6 py-3.5 bg-corporate-600 hover:bg-corporate-700 active:bg-corporate-800 text-white font-semibold rounded-xl disabled:opacity-50 shadow-md hover:shadow-lg transition-all text-sm cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                    <span>{isSubmitting ? "Sedang Mengirim..." : "Kirim Pesan"}</span>
                  </button>
                </form>
              )}

            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
