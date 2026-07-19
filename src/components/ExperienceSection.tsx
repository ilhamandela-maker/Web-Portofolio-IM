import { Experience, Education } from "../types";
import { motion } from "motion/react";
import { Calendar, Building2, MapPin, Briefcase, GraduationCap } from "lucide-react";

interface ExperienceSectionProps {
  experiences: Experience[];
  educations?: Education[];
}

export default function ExperienceSection({ experiences, educations }: ExperienceSectionProps) {
  return (
    <section id="experience-section" className="py-20 bg-slate-50 border-t border-b border-slate-200">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Title */}
        <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
          <h2 className="text-3xl sm:text-4xl font-display font-extrabold text-slate-900 tracking-tight">
            Riwayat Pengalaman Profesional
          </h2>
          <div className="h-1 w-12 bg-corporate-600 mx-auto rounded-full"></div>
          <p className="text-slate-500 text-sm sm:text-base">
            Perjalanan karir saya dalam bidang administrasi dan manajemen operasional pelanggan, didukung oleh peningkatan otomasi cerdas.
          </p>
        </div>

        {/* Timeline */}
        <div className="relative border-l-2 border-slate-200 ml-4 sm:ml-6 space-y-12">
          {experiences.map((exp, index) => {
            return (
              <motion.div
                key={exp.id}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="relative pl-8 sm:pl-10"
              >
                {/* Indicator bullet */}
                <div className={`absolute -left-[11px] top-1.5 h-5 w-5 rounded-full border-4 border-slate-50 flex items-center justify-center shadow-xs ${
                  exp.current 
                    ? "bg-corporate-600 ring-4 ring-corporate-100" 
                    : "bg-slate-300"
                }`}></div>

                {/* Experience Detail Box */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-all space-y-4">
                  
                  {/* Job metadata */}
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="p-1 bg-corporate-50 text-corporate-700 rounded">
                          <Briefcase className="h-4 w-4" />
                        </span>
                        <h3 className="text-lg font-display font-bold text-slate-950">
                          {exp.position}
                        </h3>
                      </div>
                      
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-slate-500 text-xs sm:text-sm font-medium">
                        <span className="flex items-center space-x-1">
                          <Building2 className="h-4 w-4 text-slate-400" />
                          <span>{exp.company}</span>
                        </span>
                        {exp.location && (
                          <span className="flex items-center space-x-1">
                            <MapPin className="h-4 w-4 text-slate-400" />
                            <span>{exp.location}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="inline-flex items-center space-x-1 text-xs sm:text-sm font-bold font-mono text-corporate-600 bg-corporate-50/50 px-3 py-1 rounded-full border border-corporate-100 self-start sm:self-auto">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>{exp.period}</span>
                    </div>
                  </div>

                  {/* Main Description */}
                  <p className="text-slate-600 text-sm leading-relaxed font-sans text-justify">
                    {exp.description}
                  </p>

                  {/* Highlight badges */}
                  {exp.tags && exp.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {exp.tags.map((tag, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 bg-slate-50 text-slate-600 text-xs font-semibold rounded-lg border border-slate-100"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                </div>
              </motion.div>
            );
          })}
        </div>

        {experiences.length === 0 && (
          <div className="text-center py-8">
            <p className="text-slate-500">Belum ada data pengalaman kerja.</p>
          </div>
        )}

        {/* Education Timeline / List */}
        {educations && educations.length > 0 && (
          <div className="mt-24 space-y-12">
            {/* Header Title */}
            <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
              <h2 className="text-3xl sm:text-4xl font-display font-extrabold text-slate-900 tracking-tight">
                Riwayat Pendidikan
              </h2>
              <div className="h-1 w-12 bg-blue-600 mx-auto rounded-full"></div>
              <p className="text-slate-500 text-sm sm:text-base">
                Latar belakang akademis formal yang membekali fondasi profesional saya.
              </p>
            </div>

            <div className="relative border-l-2 border-slate-200 ml-4 sm:ml-6 space-y-12">
              {educations.map((edu, index) => {
                return (
                  <motion.div
                    key={edu.id}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className="relative pl-8 sm:pl-10"
                  >
                    {/* Indicator bullet */}
                    <div className="absolute -left-[11px] top-1.5 h-5 w-5 rounded-full border-4 border-slate-50 flex items-center justify-center shadow-xs bg-blue-600 ring-4 ring-blue-100"></div>

                    {/* Education Detail Box */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-all space-y-4">
                      
                      {/* Education metadata */}
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <span className="p-1 bg-blue-50 text-blue-700 rounded">
                              <GraduationCap className="h-4 w-4" />
                            </span>
                            <h3 className="text-lg font-display font-bold text-slate-950">
                              {edu.degree}
                            </h3>
                          </div>
                          
                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-slate-500 text-xs sm:text-sm font-medium">
                            <span className="flex items-center space-x-1">
                              <Building2 className="h-4 w-4 text-slate-400" />
                              <span>{edu.institution}</span>
                            </span>
                            <span className="text-slate-400">•</span>
                            <span>{edu.field_of_study}</span>
                          </div>
                        </div>

                        <div className="inline-flex items-center space-x-1 text-xs sm:text-sm font-bold font-mono text-blue-600 bg-blue-50/50 px-3 py-1 rounded-full border border-blue-100 self-start sm:self-auto">
                          <Calendar className="h-3.5 w-3.5" />
                          <span>{edu.period}</span>
                        </div>
                      </div>

                      {/* Main Description */}
                      {edu.description && (
                        <p className="text-slate-600 text-sm leading-relaxed font-sans text-justify">
                          {edu.description}
                        </p>
                      )}

                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </section>
  );
}
