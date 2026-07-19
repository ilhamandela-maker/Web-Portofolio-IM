import { Skill, Certification } from "../types";
import { motion } from "motion/react";
import { Settings, Database, BrainCircuit, HeartHandshake, Award, ExternalLink, FileCheck } from "lucide-react";

interface SkillsSectionProps {
  skills: Skill[];
  certifications?: Certification[];
}

export default function SkillsSection({ skills, certifications = [] }: SkillsSectionProps) {
  
  const skillCategories = [
    {
      id: "admin-operations",
      label: "Administrasi & Operasional",
      icon: Settings,
      color: "text-blue-600",
      bg: "bg-blue-50 border-blue-100",
      desc: "Kemampuan inti dalam mengelola SOP, administrasi perkantoran, inventaris, dan optimasi alur pelayanan pelanggan."
    },
    {
      id: "data-science",
      label: "Data Science & SQL Database",
      icon: Database,
      color: "text-amber-600",
      bg: "bg-amber-50 border-amber-100",
      desc: "Pemrosesan kueri database relasional, visualisasi metrik bisnis, serta pemodelan analitik data sederhana menggunakan Python."
    },
    {
      id: "generative-ai",
      label: "Generative AI & LLMs",
      icon: BrainCircuit,
      color: "text-purple-600",
      bg: "bg-purple-50 border-purple-100",
      desc: "Penguasaan teknik Prompt Engineering, integrasi SDK model AI (Gemini, dll.), otomatisasi tugas, dan pengembangan AI Agent."
    },
    {
      id: "soft-skills",
      label: "Interpersonal & Soft Skills",
      icon: HeartHandshake,
      color: "text-rose-600",
      bg: "bg-rose-50 border-rose-100",
      desc: "Kompetensi sosial dalam empati pelanggan, komunikasi asertif, kerja sama tim, dan penyelesaian masalah struktural."
    }
  ];

  return (
    <section id="skills-section" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Title */}
        <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
          <h2 className="text-3xl sm:text-4xl font-display font-extrabold text-slate-900 tracking-tight">
            Kombinasi Keterampilan & Keahlian
          </h2>
          <div className="h-1 w-12 bg-corporate-600 mx-auto rounded-full"></div>
          <p className="text-slate-500 text-sm sm:text-base">
            Sinergi antara kemampuan operasional korporat tradisional dan penerapan solusi teknologi modern berbasis data dan kecerdasan buatan.
          </p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {skillCategories.map((cat, index) => {
            const CategoryIcon = cat.icon;
            const filteredSkills = skills.filter((s) => s.category === cat.id);
            
            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-slate-50 rounded-2xl border border-slate-200 p-6 flex flex-col justify-between space-y-6 hover:shadow-xs transition-all"
              >
                {/* Category Header */}
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2.5 rounded-xl border ${cat.bg} ${cat.color}`}>
                      <CategoryIcon className="h-5 w-5" />
                    </div>
                    <h3 className="text-lg font-display font-bold text-slate-900">
                      {cat.label}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-sans">
                    {cat.desc}
                  </p>
                </div>

                {/* Progress Indicators */}
                <div className="space-y-4 pt-2">
                  {filteredSkills.map((skill) => (
                    <div key={skill.id} className="space-y-1.5" id={`skill-item-${skill.id}`}>
                      <div className="flex justify-between items-center text-xs sm:text-sm font-semibold">
                        <span className="text-slate-800">{skill.name}</span>
                        <span className="text-corporate-700 font-mono text-xs">{skill.proficiency}%</span>
                      </div>
                      
                      {/* Bar Container */}
                      <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${skill.proficiency}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 1, ease: "easeOut" }}
                          className="h-full bg-gradient-to-r from-corporate-500 to-corporate-600 rounded-full"
                        ></motion.div>
                      </div>
                    </div>
                  ))}

                  {filteredSkills.length === 0 && (
                    <p className="text-xs text-slate-400 italic">Belum ada keterampilan di kategori ini.</p>
                  )}
                </div>

              </motion.div>
            );
          })}
        </div>

        {/* Professional Certifications Sub-Section */}
        <div className="mt-24 space-y-10" id="certifications-subsection">
          <div className="text-center max-w-xl mx-auto space-y-3">
            <div className="inline-flex items-center space-x-1.5 bg-corporate-50 border border-corporate-100 px-3 py-1 rounded-full text-corporate-700 text-xs font-semibold">
              <Award className="h-3.5 w-3.5" />
              <span>Sertifikasi Profesional</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 tracking-tight">
              Lisensi & Kredensial Valid
            </h3>
            <p className="text-slate-500 text-xs sm:text-sm">
              Sertifikasi resmi yang memvalidasi kompetensi di bidang Administrasi, Operasional, Data Science, dan Generative AI.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {certifications.map((cert, index) => (
              <motion.div
                key={cert.id}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                className="bg-white border border-slate-200 hover:border-corporate-300 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between relative group overflow-hidden"
              >
                {/* Decorative background circle */}
                <div className="absolute top-0 right-0 -mt-4 -mr-4 w-16 h-16 bg-corporate-50 rounded-full group-hover:scale-150 transition-transform duration-300 -z-0 opacity-40" />

                <div className="space-y-4 z-10 relative">
                  {/* Top Header */}
                  <div className="flex items-start justify-between">
                    <div className="p-2.5 bg-corporate-50 text-corporate-600 rounded-xl border border-corporate-100">
                      <FileCheck className="h-5 w-5" />
                    </div>
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                      {cert.date}
                    </span>
                  </div>

                  {/* Body Content */}
                  <div className="space-y-1">
                    <h4 className="font-display font-bold text-slate-900 text-sm sm:text-base leading-snug group-hover:text-corporate-700 transition-colors">
                      {cert.title}
                    </h4>
                    <p className="text-xs font-semibold text-slate-500">
                      Penerbit: {cert.issuer}
                    </p>
                  </div>

                  {/* Credential ID */}
                  {cert.credential_id && (
                    <div className="bg-slate-50 border border-slate-150 rounded-lg p-2 flex items-center justify-between text-[11px]">
                      <span className="text-slate-400 font-sans">ID Kredensial:</span>
                      <code className="text-slate-700 font-mono font-semibold">{cert.credential_id}</code>
                    </div>
                  )}
                </div>

                {/* Footer Link Button */}
                {cert.credential_url && (
                  <div className="pt-4 mt-4 border-t border-slate-100 z-10 relative">
                    <a
                      href={cert.credential_url}
                      target="_blank"
                      referrerPolicy="no-referrer"
                      className="w-full inline-flex items-center justify-center space-x-1.5 text-xs text-corporate-600 hover:text-corporate-700 font-bold transition-colors py-1 hover:bg-corporate-50/50 rounded-lg"
                    >
                      <span>Verifikasi Kredensial</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}
              </motion.div>
            ))}

            {certifications.length === 0 && (
              <div className="col-span-full text-center py-10 bg-slate-50 border border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center">
                <Award className="h-8 w-8 text-slate-300 mb-2" />
                <p className="text-xs text-slate-400 italic">Belum ada sertifikasi yang ditambahkan.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </section>
  );
}
