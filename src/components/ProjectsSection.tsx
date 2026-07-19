import { useState } from "react";
import { Project } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { BrainCircuit, Database, FileText, Settings, ExternalLink, Calendar, Layers } from "lucide-react";

interface ProjectsSectionProps {
  projects: Project[];
}

type FilterCategory = "all" | "generative-ai" | "data-science" | "operations" | "admin";

export default function ProjectsSection({ projects }: ProjectsSectionProps) {
  const [filter, setFilter] = useState<FilterCategory>("all");

  const categories = [
    { id: "all", label: "Semua", icon: Layers },
    { id: "generative-ai", label: "Generative AI", icon: BrainCircuit },
    { id: "data-science", label: "Data Science", icon: Database },
    { id: "operations", label: "Operations", icon: Settings },
  ];

  const filteredProjects = projects.filter((project) => {
    if (filter === "all") return true;
    return project.category === filter;
  });

  const getCategoryMeta = (cat: string) => {
    switch (cat) {
      case "generative-ai":
        return {
          label: "Generative AI",
          bg: "bg-purple-50 border-purple-100 text-purple-700",
          icon: BrainCircuit,
        };
      case "data-science":
        return {
          label: "Data Science",
          bg: "bg-amber-50 border-amber-100 text-amber-700",
          icon: Database,
        };
      case "operations":
        return {
          label: "Operations",
          bg: "bg-blue-50 border-blue-100 text-blue-700",
          icon: Settings,
        };
      default:
        return {
          label: "Administrasi",
          bg: "bg-slate-50 border-slate-100 text-slate-700",
          icon: FileText,
        };
    }
  };

  return (
    <section id="projects-section" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Title */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-12">
          <h2 className="text-3xl sm:text-4xl font-display font-extrabold text-slate-900 tracking-tight">
            Portofolio Proyek Unggulan
          </h2>
          <div className="h-1 w-12 bg-corporate-600 mx-auto rounded-full"></div>
          <p className="text-slate-500 text-sm sm:text-base">
            Kumpulan proyek pilihan yang menggabungkan keahlian operasional kantor, manajemen administrasi, pemrosesan kueri data analitik, dan otomatisasi berbasis Generative AI.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = filter === cat.id;
            return (
              <button
                key={cat.id}
                id={`filter-btn-${cat.id}`}
                onClick={() => setFilter(cat.id as FilterCategory)}
                className={`flex items-center space-x-1.5 px-4 py-2 text-xs sm:text-sm font-semibold rounded-full border transition-all cursor-pointer ${
                  isSelected
                    ? "bg-corporate-600 text-white border-corporate-600 shadow-md"
                    : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Projects Grid with Animations */}
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8"
        >
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project) => {
              const meta = getCategoryMeta(project.category);
              const CategoryIcon = meta.icon;
              return (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.4 }}
                  key={project.id}
                  id={`project-card-${project.id}`}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col h-full group"
                >
                  {/* Thumbnail Image */}
                  <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
                    <img
                      src={project.image_url}
                      alt={project.title}
                      referrerPolicy="no-referrer"
                      className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                    />
                    {/* Category Overlay */}
                    <div className="absolute top-4 left-4">
                      <span className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full border text-xs font-bold shadow-sm ${meta.bg}`}>
                        <CategoryIcon className="h-3 w-3" />
                        <span>{meta.label}</span>
                      </span>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="p-6 flex flex-col flex-grow justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-1.5 text-xs text-slate-500 font-mono">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>{project.date}</span>
                      </div>
                      
                      <h3 className="text-xl font-display font-bold text-slate-900 leading-snug group-hover:text-corporate-700 transition-colors">
                        {project.title}
                      </h3>
                      
                      <p className="text-slate-600 text-sm leading-relaxed font-sans">
                        {project.description}
                      </p>
                    </div>

                    <div className="space-y-4 pt-2">
                      {/* Tags */}
                      <div className="flex flex-wrap gap-1.5">
                        {project.tags.map((tag, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-medium font-mono rounded"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      {/* Project Link Action */}
                      {project.project_url && (
                        <a
                          href={project.project_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center space-x-1 text-xs font-bold text-corporate-600 hover:text-corporate-800 transition-colors w-fit"
                        >
                          <span>Kunjungi Demo / Tautan</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>

        {filteredProjects.length === 0 && (
          <div className="text-center py-12 border border-dashed border-slate-200 rounded-2xl">
            <Layers className="h-12 w-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 font-medium">Belum ada proyek dalam kategori ini.</p>
          </div>
        )}

      </div>
    </section>
  );
}
