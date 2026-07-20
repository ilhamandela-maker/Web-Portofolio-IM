import { motion } from "motion/react";
import { Profile } from "../types";
import { Mail, Phone, MapPin, Database, Award, ArrowRight, BrainCircuit, Sparkles, Download } from "lucide-react";

interface HeroSectionProps {
  profile: Profile;
  onNavigateToContact: () => void;
  onNavigateToProjects: () => void;
}

export default function HeroSection({
  profile,
  onNavigateToContact,
  onNavigateToProjects
}: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden py-16 lg:py-24 bg-gradient-to-b from-corporate-50 via-white to-slate-50">
      {/* Abstract Background Accents */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-corporate-100 rounded-full blur-3xl opacity-40 -translate-y-12"></div>
      <div className="absolute bottom-12 right-1/4 w-96 h-96 bg-blue-50 rounded-full blur-3xl opacity-50 translate-y-12"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Bio Content Text */}
          <div className="lg:col-span-7 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center space-x-2 px-3 py-1 bg-corporate-100 border border-corporate-200 rounded-full text-corporate-800 text-xs font-semibold tracking-wide"
            >
              <Sparkles className="h-3.5 w-3.5 text-corporate-600 animate-pulse" />
              <span>Operations • Data Science • Generative AI</span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="space-y-2"
            >
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-extrabold text-slate-900 tracking-tight leading-tight">
                Halo, Saya <span className="text-transparent bg-clip-text bg-gradient-to-r from-corporate-700 via-corporate-600 to-blue-600">{profile.name}</span>
              </h1>
              <p className="text-lg sm:text-xl font-medium text-slate-700 leading-relaxed font-sans max-w-2xl">
                {profile.title}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-slate-600 font-sans leading-relaxed text-base sm:text-lg max-w-xl rich-text-content"
              dangerouslySetInnerHTML={{ __html: profile.bio }}
            />

            {/* Quick Contact Badges */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-wrap gap-y-2 gap-x-4 text-xs font-mono text-slate-500"
            >
              <div className="flex items-center space-x-1 bg-white border border-slate-200 px-3 py-1.5 rounded-md shadow-xs">
                <Mail className="h-3.5 w-3.5 text-corporate-500" />
                <span>{profile.email}</span>
              </div>
              <div className="flex items-center space-x-1 bg-white border border-slate-200 px-3 py-1.5 rounded-md shadow-xs">
                <MapPin className="h-3.5 w-3.5 text-corporate-500" />
                <span>{profile.location}</span>
              </div>
            </motion.div>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="flex flex-col sm:flex-row gap-3 pt-2"
            >
              <button
                id="hero-cta-projects"
                onClick={onNavigateToProjects}
                className="flex items-center justify-center space-x-2 px-6 py-3.5 bg-corporate-600 hover:bg-corporate-700 active:bg-corporate-800 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all text-sm group"
              >
                <span>Lihat Portofolio Proyek</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
              <button
                id="hero-cta-cv"
                onClick={() => {
                  const cvContent = `CURRICULUM VITAE - ${profile.name}\n\nTitle: ${profile.title}\nEmail: ${profile.email}\nLocation: ${profile.location}\n\nBio:\n${profile.bio.replace(/<[^>]*>/g, "")}\n\nFor the full interactive portfolio, visit: ${window.location.origin}`;
                  const blob = new Blob([cvContent], { type: "text/plain;charset=utf-8;" });
                  const url = URL.createObjectURL(blob);
                  const link = document.createElement("a");
                  link.setAttribute("href", url);
                  link.setAttribute("download", `CV_${profile.name.replace(/\s+/g, "_")}.txt`);
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                }}
                className="flex items-center justify-center space-x-2 px-6 py-2 border border-gray-400 rounded-md hover:bg-gray-100 font-medium text-sm text-slate-700 transition-all cursor-pointer"
              >
                <Download className="h-4 w-4 text-slate-500" />
                <span>Unduh CV</span>
              </button>
            </motion.div>
          </div>

          {/* Profile Card Mockup */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-5 flex justify-center"
          >
            <div className="relative w-full max-w-sm">
              {/* Outer decorative ring */}
              <div className="absolute inset-0 bg-gradient-to-tr from-corporate-500 to-blue-400 rounded-3xl rotate-6 blur-md opacity-25"></div>
              
              <div className="relative bg-white border border-slate-200 rounded-3xl shadow-xl overflow-hidden p-5 space-y-4">
                <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left space-y-3 sm:space-y-0 sm:space-x-4">
                  <img
                    src={profile.avatar_url}
                    alt={profile.name}
                    referrerPolicy="no-referrer"
                    className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-2 border-corporate-100 shadow-md transform hover:scale-105 transition-transform duration-300"
                  />
                  <div className="space-y-1.5 flex flex-col justify-center h-full">
                    <h3 className="font-display font-bold text-xl text-slate-900 leading-tight">{profile.name}</h3>
                    <p className="text-xs text-corporate-600 font-medium">Ops & AI Specialist</p>
                    <div className="pt-0.5">
                      <span className="inline-block px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[9px] font-bold rounded-full border border-emerald-100">
                        ● Open to Projects
                      </span>
                    </div>
                  </div>
                </div>

                <div className="h-px bg-slate-100"></div>

                <div className="space-y-3.5">
                  <div className="flex items-start space-x-2.5 text-xs">
                    <div className="p-1.5 bg-blue-50 text-blue-600 rounded-md mt-0.5 shrink-0">
                      <Award className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-800 text-xs">Administrasi & Operasional</h4>
                      <p className="text-slate-500 text-[11px] mt-0.5 leading-relaxed">Ahli dalam manajemen SOP, optimalisasi administrasi logistik, dan relasi akun.</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-2.5 text-xs">
                    <div className="p-1.5 bg-amber-50 text-amber-600 rounded-md mt-0.5 shrink-0">
                      <Database className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-800 text-xs">Basic Data Science</h4>
                      <p className="text-slate-500 text-[11px] mt-0.5 leading-relaxed">Menganalisis matriks operasional menggunakan Python Pandas dan kueri SQL PostgreSQL.</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-2.5 text-xs">
                    <div className="p-1.5 bg-purple-50 text-purple-600 rounded-md mt-0.5 shrink-0">
                      <BrainCircuit className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-800 text-xs">Generative AI Specialist</h4>
                      <p className="text-slate-500 text-[11px] mt-0.5 leading-relaxed">Mengimplementasikan otomatisasi prompt cerdas dan Gemini API untuk mengefisienkan pelayanan.</p>
                    </div>
                  </div>
                </div>


              </div>
            </div>
          </motion.div>

        </div>

        {/* Short Personal Expanded Narrative (Bento Block) */}
        <div className="mt-16 pt-12 border-t border-slate-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-4">
              <h3 className="font-display font-bold text-xl text-slate-800">Filosofi Kerja & Visi</h3>
              <div 
                className="text-slate-600 leading-relaxed text-sm sm:text-base rich-text-content space-y-2"
                dangerouslySetInnerHTML={{ __html: profile.bio_expanded }}
              />
            </div>
            <div className="bg-gradient-to-tr from-corporate-900 to-corporate-800 text-white rounded-2xl p-6 flex flex-col justify-between shadow-md relative overflow-hidden">
              <div className="absolute right-0 bottom-0 translate-x-8 translate-y-8 w-24 h-24 bg-corporate-700 rounded-full opacity-20 blur-xl"></div>
              <div className="space-y-2">
                <div className="h-9 w-9 bg-corporate-700 rounded-lg flex items-center justify-center text-corporate-200">
                  <Sparkles className="h-5 w-5" />
                </div>
                <h4 className="font-display font-semibold text-sm">Tertarik Berkolaborasi?</h4>
                <p className="text-xs text-corporate-200 leading-relaxed">
                  Saya selalu antusias berdiskusi mengenai proyek otomatisasi operasional bisnis, visualisasi analitik data, maupun aplikasi berbasis AI.
                </p>
              </div>
              <button
                id="hero-cta-bento-contact"
                onClick={onNavigateToContact}
                className="mt-4 inline-flex items-center space-x-1.5 text-xs font-bold text-white bg-corporate-700 hover:bg-corporate-600 active:bg-corporate-800 px-4 py-2 rounded-lg transition-all w-fit"
              >
                <span>Diskusikan Proyek</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
