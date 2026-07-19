import { useState, useEffect, FormEvent, DragEvent, ChangeEvent } from "react";
import { motion } from "motion/react";
import { 
  User, Briefcase, Award, MessageSquare, Database, Plus, Trash2, 
  Save, AlertCircle, CheckCircle, Upload, Copy, Check, FileCode, Settings, Loader2,
  Pencil, X, GraduationCap
} from "lucide-react";
import { Profile, Project, Experience, Skill, Message, Certification, Education } from "../types";
import { portfolioService, isSupabaseConfigured } from "../supabaseClient";
import RichTextEditor from "./RichTextEditor";

interface DashboardProps {
  profile: Profile;
  onUpdateProfile: (p: Profile) => void;
  projects: Project[];
  onUpdateProjects: (p: Project[]) => void;
  experiences: Experience[];
  onUpdateExperiences: (e: Experience[]) => void;
  skills: Skill[];
  onUpdateSkills: (s: Skill[]) => void;
  certifications: Certification[];
  onUpdateCertifications: (c: Certification[]) => void;
  educations: Education[];
  onUpdateEducations: (e: Education[]) => void;
}

type SubTab = "profile" | "projects" | "experiences" | "education" | "skills_certifications" | "messages" | "sql";

export default function Dashboard({
  profile,
  onUpdateProfile,
  projects,
  onUpdateProjects,
  experiences,
  onUpdateExperiences,
  skills,
  onUpdateSkills,
  certifications,
  onUpdateCertifications,
  educations,
  onUpdateEducations
}: DashboardProps) {
  const [activeSubTab, setActiveSubTab] = useState<SubTab>("profile");
  const [messages, setMessages] = useState<Message[]>([]);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Profile Form State
  const [profileForm, setProfileForm] = useState<Profile>({ ...profile });

  // Project Form State
  const [projectForm, setProjectForm] = useState<Omit<Project, "id">>({
    title: "",
    description: "",
    category: "generative-ai",
    image_url: "https://images.unsplash.com/photo-1557200134-90327ee9fafa?q=80&w=600&h=400&fit=crop",
    tags: [],
    project_url: "",
    date: ""
  });
  const [projectTagsInput, setProjectTagsInput] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  // Experience Form State
  const [expForm, setExpForm] = useState<Omit<Experience, "id">>({
    company: "",
    position: "",
    period: "",
    description: "",
    location: "",
    current: false,
    tags: []
  });
  const [expTagsInput, setExpTagsInput] = useState("");

  // Skill Form State
  const [skillForm, setSkillForm] = useState<Omit<Skill, "id">>({
    name: "",
    category: "admin-operations",
    proficiency: 80
  });

  // Certification Form State
  const [certForm, setCertForm] = useState<Omit<Certification, "id">>({
    title: "",
    issuer: "",
    date: "",
    credential_id: "",
    credential_url: ""
  });

  // Education Form State
  const [eduForm, setEduForm] = useState<Omit<Education, "id">>({
    institution: "",
    degree: "",
    field_of_study: "",
    period: "",
    description: ""
  });

  // SQL Best Practice Script
  const [sqlCode, setSqlCode] = useState("");
  const [copied, setCopied] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);

  // Edit Mode States
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [editingExpId, setEditingExpId] = useState<string | null>(null);
  const [editingSkillId, setEditingSkillId] = useState<string | null>(null);
  const [editingCertId, setEditingCertId] = useState<string | null>(null);
  const [editingEduId, setEditingEduId] = useState<string | null>(null);

  // Inner Tab and certificate upload states
  const [innerTab, setInnerTab] = useState<"skills" | "certifications">("skills");
  const [isUploadingCert, setIsUploadingCert] = useState(false);

  // Custom Confirmation Modal State
  const [deleteConfirm, setDeleteConfirm] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  useEffect(() => {
    // Fetch SQL script
    fetch("/src/supabase_bestpractices.sql")
      .then((res) => res.text())
      .then((text) => setSqlCode(text))
      .catch(() => setSqlCode("-- SQL script could not be loaded directly, check files --"));

    // Fetch messages
    const loadMessages = async () => {
      const msgs = await portfolioService.getMessages();
      setMessages(msgs);
    };
    loadMessages();
  }, [activeSubTab]);

  const showFeedback = (type: "success" | "error", text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4000);
  };

  // 0. SEED INITIAL DATA TO SUPABASE
  const handleSeedData = () => {
    setDeleteConfirm({
      isOpen: true,
      title: "Inisialisasi Data Awal (Seeding)",
      message: "Apakah Anda yakin ingin melakukan seeding data awal ke Supabase? Ini akan menambahkan profil, proyek, keahlian, dan pengalaman default jika tabel Anda masih kosong.",
      onConfirm: async () => {
        setIsSeeding(true);
        try {
          await portfolioService.seedSupabaseData();
          showFeedback("success", "Berhasil melakukan seeding data awal ke database Supabase Anda!");
          // Refresh page data
          const [profData, projData, expData, skillData, certData] = await Promise.all([
            portfolioService.getProfile(),
            portfolioService.getProjects(),
            portfolioService.getExperiences(),
            portfolioService.getSkills(),
            portfolioService.getCertifications()
          ]);
          onUpdateProfile(profData);
          onUpdateProjects(projData);
          onUpdateExperiences(expData);
          onUpdateSkills(skillData);
          onUpdateCertifications(certData);
        } catch (err: any) {
          showFeedback("error", err.message || "Gagal melakukan seeding data ke Supabase. Pastikan tabel sudah dibuat.");
        } finally {
          setIsSeeding(false);
          setDeleteConfirm(null);
        }
      }
    });
  };

  // 1. SAVE PROFILE
  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const updated = await portfolioService.updateProfile(profileForm);
      onUpdateProfile(updated);
      showFeedback("success", "Profil Anda berhasil diperbarui!");
    } catch (err: any) {
      showFeedback("error", err.message || "Gagal menyimpan profil");
    }
  };

  // 2. SAVE / UPDATE PROJECT
  const handleSaveProject = async (e: FormEvent) => {
    e.preventDefault();
    if (!projectForm.title || !projectForm.description || !projectForm.date) {
      showFeedback("error", "Harap isi semua kolom wajib untuk proyek!");
      return;
    }

    try {
      const tags = projectTagsInput
        .split(",")
        .map((t) => t.trim())
        .filter((t) => t !== "");

      if (editingProjectId) {
        const updated = await portfolioService.updateProject({
          ...projectForm,
          tags,
          id: editingProjectId
        });
        onUpdateProjects(projects.map((p) => (p.id === editingProjectId ? updated : p)));
        setEditingProjectId(null);
        showFeedback("success", "Proyek berhasil diperbarui!");
      } else {
        const created = await portfolioService.addProject({
          ...projectForm,
          tags
        });
        onUpdateProjects([created, ...projects]);
        showFeedback("success", "Proyek baru berhasil ditambahkan!");
      }

      setProjectForm({
        title: "",
        description: "",
        category: "generative-ai",
        image_url: "https://images.unsplash.com/photo-1557200134-90327ee9fafa?q=80&w=600&h=400&fit=crop",
        tags: [],
        project_url: "",
        date: ""
      });
      setProjectTagsInput("");
    } catch (err: any) {
      showFeedback("error", err.message || "Gagal menyimpan proyek");
    }
  };

  const handleStartEditProject = (proj: Project) => {
    setProjectForm({
      title: proj.title,
      description: proj.description,
      category: proj.category,
      image_url: proj.image_url,
      tags: proj.tags || [],
      project_url: proj.project_url || "",
      date: proj.date
    });
    setProjectTagsInput((proj.tags || []).join(", "));
    setEditingProjectId(proj.id);
  };

  const handleCancelEditProject = () => {
    setEditingProjectId(null);
    setProjectForm({
      title: "",
      description: "",
      category: "generative-ai",
      image_url: "https://images.unsplash.com/photo-1557200134-90327ee9fafa?q=80&w=600&h=400&fit=crop",
      tags: [],
      project_url: "",
      date: ""
    });
    setProjectTagsInput("");
  };

  // DELETE PROJECT
  const handleDeleteProject = (id: string) => {
    setDeleteConfirm({
      isOpen: true,
      title: "Hapus Proyek Portofolio",
      message: "Apakah Anda yakin ingin menghapus proyek ini? Tindakan ini tidak dapat dibatalkan.",
      onConfirm: async () => {
        try {
          await portfolioService.deleteProject(id);
          onUpdateProjects(projects.filter((p) => p.id !== id));
          if (editingProjectId === id) {
            handleCancelEditProject();
          }
          showFeedback("success", "Proyek berhasil dihapus.");
        } catch (err: any) {
          showFeedback("error", "Gagal menghapus proyek");
        } finally {
          setDeleteConfirm(null);
        }
      }
    });
  };

  // 3. SAVE / UPDATE EXPERIENCE
  const handleSaveExperience = async (e: FormEvent) => {
    e.preventDefault();
    if (!expForm.company || !expForm.position || !expForm.period || !expForm.description) {
      showFeedback("error", "Harap isi semua kolom wajib!");
      return;
    }

    try {
      const tags = expTagsInput
        .split(",")
        .map((t) => t.trim())
        .filter((t) => t !== "");

      if (editingExpId) {
        const updated = await portfolioService.updateExperience({
          ...expForm,
          tags,
          id: editingExpId
        });
        onUpdateExperiences(experiences.map((e) => (e.id === editingExpId ? updated : e)));
        setEditingExpId(null);
        showFeedback("success", "Pengalaman kerja berhasil diperbarui!");
      } else {
        const created = await portfolioService.addExperience({
          ...expForm,
          tags
        });
        onUpdateExperiences([created, ...experiences]);
        showFeedback("success", "Pengalaman kerja berhasil ditambahkan!");
      }

      setExpForm({
        company: "",
        position: "",
        period: "",
        description: "",
        location: "",
        current: false,
        tags: []
      });
      setExpTagsInput("");
    } catch (err: any) {
      showFeedback("error", "Gagal menyimpan pengalaman kerja");
    }
  };

  const handleStartEditExp = (exp: Experience) => {
    setExpForm({
      company: exp.company,
      position: exp.position,
      period: exp.period,
      description: exp.description,
      location: exp.location || "",
      current: exp.current || false,
      tags: exp.tags || []
    });
    setExpTagsInput((exp.tags || []).join(", "));
    setEditingExpId(exp.id);
  };

  const handleCancelEditExp = () => {
    setEditingExpId(null);
    setExpForm({
      company: "",
      position: "",
      period: "",
      description: "",
      location: "",
      current: false,
      tags: []
    });
    setExpTagsInput("");
  };

  const handleDeleteExperience = (id: string) => {
    setDeleteConfirm({
      isOpen: true,
      title: "Hapus Riwayat Karir",
      message: "Apakah Anda yakin ingin menghapus riwayat karir ini?",
      onConfirm: async () => {
        try {
          await portfolioService.deleteExperience(id);
          onUpdateExperiences(experiences.filter((e) => e.id !== id));
          if (editingExpId === id) {
            handleCancelEditExp();
          }
          showFeedback("success", "Pengalaman kerja dihapus.");
        } catch (err: any) {
          showFeedback("error", "Gagal menghapus data");
        } finally {
          setDeleteConfirm(null);
        }
      }
    });
  };

  // 4. SAVE / UPDATE SKILL
  const handleSaveSkill = async (e: FormEvent) => {
    e.preventDefault();
    if (!skillForm.name) {
      showFeedback("error", "Nama keterampilan harus diisi!");
      return;
    }

    try {
      if (editingSkillId) {
        const updated = await portfolioService.updateSkill({
          ...skillForm,
          id: editingSkillId
        });
        onUpdateSkills(skills.map((s) => (s.id === editingSkillId ? updated : s)));
        setEditingSkillId(null);
        showFeedback("success", "Keterampilan berhasil diperbarui!");
      } else {
        const created = await portfolioService.addSkill(skillForm);
        onUpdateSkills([...skills, created]);
        showFeedback("success", "Keterampilan baru berhasil disimpan!");
      }

      setSkillForm({
        name: "",
        category: "admin-operations",
        proficiency: 80
      });
    } catch (err: any) {
      showFeedback("error", "Gagal menyimpan keterampilan");
    }
  };

  const handleStartEditSkill = (skill: Skill) => {
    setSkillForm({
      name: skill.name,
      category: skill.category,
      proficiency: skill.proficiency
    });
    setEditingSkillId(skill.id);
    setInnerTab("skills");
  };

  const handleCancelEditSkill = () => {
    setEditingSkillId(null);
    setSkillForm({
      name: "",
      category: "admin-operations",
      proficiency: 80
    });
  };

  const handleDeleteSkill = (id: string) => {
    setDeleteConfirm({
      isOpen: true,
      title: "Hapus Keterampilan",
      message: "Apakah Anda yakin ingin menghapus keterampilan ini?",
      onConfirm: async () => {
        try {
          await portfolioService.deleteSkill(id);
          onUpdateSkills(skills.filter((s) => s.id !== id));
          if (editingSkillId === id) {
            handleCancelEditSkill();
          }
          showFeedback("success", "Keterampilan dihapus.");
        } catch (err: any) {
          showFeedback("error", "Gagal menghapus keterampilan");
        } finally {
          setDeleteConfirm(null);
        }
      }
    });
  };

  // 4.5. SAVE / UPDATE CERTIFICATIONS
  const handleSaveCertification = async (e: FormEvent) => {
    e.preventDefault();
    if (!certForm.title || !certForm.issuer || !certForm.date) {
      showFeedback("error", "Judul, Penerbit, dan Tanggal sertifikasi harus diisi!");
      return;
    }

    try {
      if (editingCertId) {
        const updated = await portfolioService.updateCertification({
          ...certForm,
          id: editingCertId
        });
        onUpdateCertifications(certifications.map((c) => (c.id === editingCertId ? updated : c)));
        setEditingCertId(null);
        showFeedback("success", "Sertifikasi berhasil diperbarui!");
      } else {
        const created = await portfolioService.addCertification(certForm);
        onUpdateCertifications([created, ...certifications]);
        showFeedback("success", "Sertifikasi baru berhasil disimpan!");
      }

      setCertForm({
        title: "",
        issuer: "",
        date: "",
        credential_id: "",
        credential_url: ""
      });
    } catch (err: any) {
      showFeedback("error", "Gagal menyimpan sertifikasi");
    }
  };

  const handleStartEditCert = (cert: Certification) => {
    setCertForm({
      title: cert.title,
      issuer: cert.issuer,
      date: cert.date,
      credential_id: cert.credential_id || "",
      credential_url: cert.credential_url || ""
    });
    setEditingCertId(cert.id);
    setInnerTab("certifications");
  };

  const handleCancelEditCert = () => {
    setEditingCertId(null);
    setCertForm({
      title: "",
      issuer: "",
      date: "",
      credential_id: "",
      credential_url: ""
    });
  };

  const handleDeleteCertification = (id: string) => {
    setDeleteConfirm({
      isOpen: true,
      title: "Hapus Sertifikasi Profesional",
      message: "Apakah Anda yakin ingin menghapus sertifikasi profesional ini?",
      onConfirm: async () => {
        try {
          await portfolioService.deleteCertification(id);
          onUpdateCertifications(certifications.filter((c) => c.id !== id));
          if (editingCertId === id) {
            handleCancelEditCert();
          }
          showFeedback("success", "Sertifikasi berhasil dihapus.");
        } catch (err: any) {
          showFeedback("error", "Gagal menghapus sertifikasi");
        } finally {
          setDeleteConfirm(null);
        }
      }
    });
  };

  // 4.6. SAVE / UPDATE EDUCATION
  const handleSaveEducation = async (e: FormEvent) => {
    e.preventDefault();
    if (!eduForm.institution || !eduForm.degree || !eduForm.field_of_study || !eduForm.period) {
      showFeedback("error", "Judul Institusi, Gelar, Bidang Studi, dan Periode harus diisi!");
      return;
    }

    try {
      if (editingEduId) {
        const updated = await portfolioService.updateEducation({
          ...eduForm,
          id: editingEduId
        });
        onUpdateEducations(educations.map((edu) => (edu.id === editingEduId ? updated : edu)));
        setEditingEduId(null);
        showFeedback("success", "Riwayat pendidikan berhasil diperbarui!");
      } else {
        const created = await portfolioService.addEducation(eduForm);
        onUpdateEducations([created, ...educations]);
        showFeedback("success", "Riwayat pendidikan baru berhasil disimpan!");
      }

      setEduForm({
        institution: "",
        degree: "",
        field_of_study: "",
        period: "",
        description: ""
      });
    } catch (err: any) {
      showFeedback("error", "Gagal menyimpan riwayat pendidikan");
    }
  };

  const handleStartEditEdu = (edu: Education) => {
    setEduForm({
      institution: edu.institution,
      degree: edu.degree,
      field_of_study: edu.field_of_study,
      period: edu.period,
      description: edu.description || ""
    });
    setEditingEduId(edu.id);
  };

  const handleCancelEditEdu = () => {
    setEditingEduId(null);
    setEduForm({
      institution: "",
      degree: "",
      field_of_study: "",
      period: "",
      description: ""
    });
  };

  const handleDeleteEducation = (id: string) => {
    setDeleteConfirm({
      isOpen: true,
      title: "Hapus Riwayat Pendidikan",
      message: "Apakah Anda yakin ingin menghapus riwayat pendidikan ini?",
      onConfirm: async () => {
        try {
          await portfolioService.deleteEducation(id);
          onUpdateEducations(educations.filter((edu) => edu.id !== id));
          if (editingEduId === id) {
            handleCancelEditEdu();
          }
          showFeedback("success", "Riwayat pendidikan berhasil dihapus.");
        } catch (err: any) {
          showFeedback("error", "Gagal menghapus riwayat pendidikan");
        } finally {
          setDeleteConfirm(null);
        }
      }
    });
  };

  // DELETE MESSAGE
  const handleDeleteMessage = (id: string) => {
    setDeleteConfirm({
      isOpen: true,
      title: "Hapus Pesan Masuk",
      message: "Apakah Anda yakin ingin menghapus pesan masuk ini?",
      onConfirm: async () => {
        try {
          await portfolioService.deleteMessage(id);
          setMessages(messages.filter((m) => m.id !== id));
          showFeedback("success", "Pesan masuk dihapus.");
        } catch (err: any) {
          showFeedback("error", "Gagal menghapus pesan");
        } finally {
          setDeleteConfirm(null);
        }
      }
    });
  };

  // COPY SQL
  const handleCopySQL = () => {
    navigator.clipboard.writeText(sqlCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // IMAGE FILE UPLOAD HANDLER (DRAG & DROP + CLICK)
  const processImageFile = async (file: File) => {
    setIsUploading(true);
    try {
      const uploadedUrl = await portfolioService.uploadImage(file, file.name);
      setProjectForm((prev) => ({ ...prev, image_url: uploadedUrl }));
      showFeedback("success", "Gambar proyek berhasil diunggah secara otomatis!");
    } catch (e) {
      showFeedback("error", "Gagal mengunggah file gambar");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrag = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith("image/")) {
        await processImageFile(file);
      } else {
        showFeedback("error", "Hanya diperbolehkan mengunggah file gambar!");
      }
    }
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      await processImageFile(file);
    }
  };

  const handleAvatarFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!file.type.startsWith("image/")) {
        showFeedback("error", "Hanya diperbolehkan mengunggah file gambar!");
        return;
      }
      setIsUploadingAvatar(true);
      try {
        const uploadedUrl = await portfolioService.uploadImage(file, `avatar_${file.name}`);
        setProfileForm((prev) => ({ ...prev, avatar_url: uploadedUrl }));
        showFeedback("success", "Foto profil berhasil diunggah! Jangan lupa klik 'Simpan Perubahan' di bawah.");
      } catch (err: any) {
        showFeedback("error", "Gagal mengunggah foto profil");
      } finally {
        setIsUploadingAvatar(false);
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Title Header */}
      <div className="border-b border-slate-150 pb-6 mb-8 flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900 tracking-tight">
            Dashboard Manajemen Portofolio
          </h2>
          <p className="text-slate-500 text-xs sm:text-sm mt-1">
            Sistem manajemen konten terpadu untuk CV, resume, portofolio proyek, keterampilan, dan interaksi klien.
          </p>
        </div>
      </div>

      {/* Floating feedback alert */}
      {feedback && (
        <div className={`fixed top-20 right-6 z-50 flex items-center space-x-2 px-4 py-3 rounded-xl shadow-lg border text-sm font-semibold transition-all animate-bounce ${
          feedback.type === "success"
            ? "bg-emerald-50 text-emerald-800 border-emerald-100"
            : "bg-rose-50 text-rose-800 border-rose-100"
        }`}>
          {feedback.type === "success" ? <CheckCircle className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Sub Tabs Navigation */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        
        {/* Sidebar tabs list */}
        <div className="md:col-span-3 flex flex-col space-y-1">
          {[
            { id: "profile", label: "Kelola Profil", icon: User },
            { id: "projects", label: "Kelola Proyek", icon: Briefcase },
            { id: "experiences", label: "Pengalaman Kerja", icon: Briefcase },
            { id: "education", label: "Pendidikan", icon: GraduationCap },
            { id: "skills_certifications", label: "Keahlian & Sertifikasi", icon: Award },
            { id: "messages", label: `Pesan Masuk (${messages.length})`, icon: MessageSquare }
          ].map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`dashboard-tab-${tab.id}`}
                onClick={() => setActiveSubTab(tab.id as SubTab)}
                className={`flex items-center space-x-2.5 w-full text-left px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                  isSelected
                    ? "bg-corporate-600 text-white shadow-md shadow-corporate-100"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <Icon className="h-4.5 w-4.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Dashboard Panels */}
        <div className="md:col-span-9 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs min-h-[480px]">
          
          {/* TAB 1: PROFILE MANAGEMENT */}
          {activeSubTab === "profile" && (
            <div className="space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-lg font-bold text-slate-900">Kelola Profil Personal</h3>
                <p className="text-slate-500 text-xs mt-1">Perbarui biodata dan link portofolio eksternal Anda.</p>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Nama Lengkap</label>
                    <input
                      type="text"
                      required
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm text-slate-800"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Gelar / Headline</label>
                    <input
                      type="text"
                      required
                      value={profileForm.title}
                      onChange={(e) => setProfileForm({ ...profileForm, title: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm text-slate-800"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1.5">Deskripsi Singkat (Bio)</label>
                  <RichTextEditor
                    value={profileForm.bio}
                    onChange={(val) => setProfileForm({ ...profileForm, bio: val })}
                    placeholder="Tulis biografi singkat profesional Anda di sini..."
                    minHeightClass="min-h-[100px]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1.5">Filosofi & Visi Kerja (Expanded)</label>
                  <RichTextEditor
                    value={profileForm.bio_expanded}
                    onChange={(val) => setProfileForm({ ...profileForm, bio_expanded: val })}
                    placeholder="Tulis visi, filosofi kerja, dan nilai-nilai profesional Anda..."
                    minHeightClass="min-h-[180px]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Alamat Email</label>
                    <input
                      type="email"
                      required
                      value={profileForm.email}
                      onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm text-slate-800"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Telepon</label>
                    <input
                      type="text"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm text-slate-800"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Lokasi</label>
                    <input
                      type="text"
                      value={profileForm.location}
                      onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm text-slate-800"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">LinkedIn Profile URL</label>
                    <input
                      type="text"
                      value={profileForm.linkedin}
                      onChange={(e) => setProfileForm({ ...profileForm, linkedin: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm text-slate-800"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">GitHub URL</label>
                    <input
                      type="text"
                      value={profileForm.github}
                      onChange={(e) => setProfileForm({ ...profileForm, github: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm text-slate-800"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Avatar / Foto Profil</label>
                    <div className="flex items-center space-x-2">
                      <div className="relative shrink-0">
                        <img
                          src={profileForm.avatar_url || "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=150&h=150&fit=crop"}
                          alt="Preview"
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-lg object-cover border border-slate-200 shadow-xs"
                        />
                        {isUploadingAvatar && (
                          <div className="absolute inset-0 bg-slate-900/40 rounded-lg flex items-center justify-center">
                            <Loader2 className="h-4 w-4 text-white animate-spin" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 relative flex items-stretch">
                        <input
                          type="text"
                          value={profileForm.avatar_url}
                          onChange={(e) => setProfileForm({ ...profileForm, avatar_url: e.target.value })}
                          placeholder="Masukkan URL foto..."
                          className="w-full bg-slate-50 border border-slate-200 rounded-l-lg p-2.5 pr-20 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-corporate-500 focus:border-corporate-500"
                        />
                        <label className="absolute right-0 top-0 bottom-0 px-3 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-700 text-xs font-bold rounded-r-lg border-y border-r border-slate-200 flex items-center justify-center space-x-1 cursor-pointer transition-colors">
                          <Upload className="h-3 w-3" />
                          <span>{isUploadingAvatar ? "Proses..." : "Pilih"}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleAvatarFileChange}
                            disabled={isUploadingAvatar}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="sticky bottom-0 bg-white py-4 mt-6 border-t border-slate-100 flex justify-end z-10 shadow-[0_-4px_12px_-4px_rgba(0,0,0,0.05)]">
                  <button
                    type="submit"
                    className="w-full sm:w-auto flex items-center justify-center space-x-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-sm font-bold rounded-xl shadow-lg shadow-blue-100 hover:shadow-xl hover:shadow-blue-200 transition-all cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
                  >
                    <Save className="h-4 w-4" />
                    <span>Simpan Perubahan</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 2: PROJECTS MANAGEMENT */}
          {activeSubTab === "projects" && (
            <div className="space-y-8">
              
              {/* Form to Add/Edit Project */}
              <div className="space-y-4 border-b border-slate-100 pb-6 bg-slate-50/50 p-5 rounded-2xl border border-slate-200">
                <div className="pb-2">
                  <h3 className="text-lg font-bold text-slate-900">{editingProjectId ? "Edit Proyek Portofolio" : "Tambah Proyek Portofolio Baru"}</h3>
                  <p className="text-slate-500 text-xs">{editingProjectId ? "Perbarui detail proyek portofolio Anda di bawah ini." : "Buat rekam proyek baru dan unggah aset gambarnya."}</p>
                </div>

                <form onSubmit={handleSaveProject} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Judul Proyek *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Sistem Penjadwalan Cerdas"
                        value={projectForm.title}
                        onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm text-slate-800"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Kategori *</label>
                      <select
                        value={projectForm.category}
                        onChange={(e) => setProjectForm({ ...projectForm, category: e.target.value as any })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm text-slate-800"
                      >
                        <option value="operations">Operations & Perkantoran</option>
                        <option value="data-science">Data Science & Analisis</option>
                        <option value="generative-ai">Generative AI / LLM</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Penjelasan Singkat Proyek *</label>
                    <textarea
                      rows={3}
                      required
                      placeholder="Tuliskan latar belakang masalah, solusi yang dibuat, serta dampaknya."
                      value={projectForm.description}
                      onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm text-slate-800"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Waktu Pembuatan * (e.g. Maret 2026)</label>
                      <input
                        type="text"
                        required
                        placeholder="Maret 2026"
                        value={projectForm.date}
                        onChange={(e) => setProjectForm({ ...projectForm, date: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm text-slate-800"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Tautan Proyek / Demo (Opsional)</label>
                      <input
                        type="text"
                        placeholder="https://example.com"
                        value={projectForm.project_url}
                        onChange={(e) => setProjectForm({ ...projectForm, project_url: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm text-slate-800"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Tags / Teknologi (Pisahkan dengan koma)</label>
                    <input
                      type="text"
                      placeholder="Python, Gemini API, SOP, PostgreSQL"
                      value={projectTagsInput}
                      onChange={(e) => setProjectTagsInput(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm text-slate-800"
                    />
                  </div>

                  {/* Drag and Drop File Image Uploader */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Gambar Thumbnail Proyek</label>
                    <div
                      onDragEnter={handleDrag}
                      onDragOver={handleDrag}
                      onDragLeave={handleDrag}
                      onDrop={handleDrop}
                      className={`border-2 border-dashed rounded-xl p-6 text-center transition-all ${
                        dragActive
                          ? "border-corporate-600 bg-corporate-50"
                          : "border-slate-200 bg-slate-50 hover:bg-slate-100"
                      }`}
                    >
                      <input
                        type="file"
                        id="project-image-file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                      
                      <div className="flex flex-col items-center space-y-2">
                        <div className="p-3 bg-white rounded-full shadow-xs text-slate-500">
                          {isUploading ? <CheckCircle className="h-6 w-6 animate-spin text-corporate-600" /> : <Upload className="h-6 w-6" />}
                        </div>
                        <div className="text-xs sm:text-sm text-slate-600">
                          <label htmlFor="project-image-file" className="font-bold text-corporate-600 hover:text-corporate-700 cursor-pointer underline">
                            Pilih File Gambar
                          </label>
                          <span> atau seret dan lepas di sini</span>
                        </div>
                        <p className="text-[11px] text-slate-400">PNG, JPG, JPEG hingga 5MB. Gambar otomatis tersimpan ke Bucket Storage Supabase.</p>
                      </div>
                    </div>

                    {projectForm.image_url && (
                      <div className="flex items-center space-x-3 p-2 border border-slate-100 rounded-lg bg-slate-50">
                        <img src={projectForm.image_url} alt="Preview" className="h-10 w-16 object-cover rounded" />
                        <div className="flex-1 overflow-hidden">
                          <p className="text-[11px] text-slate-400">URL Gambar Terpilih:</p>
                          <p className="text-xs text-slate-700 font-mono truncate">{projectForm.image_url}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      type="submit"
                      className="flex items-center justify-center space-x-1.5 px-5 py-2.5 bg-corporate-600 hover:bg-corporate-700 active:bg-corporate-800 text-white text-sm font-semibold rounded-lg cursor-pointer"
                    >
                      {editingProjectId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                      <span>{editingProjectId ? "Simpan Perubahan" : "Tambahkan Proyek"}</span>
                    </button>
                    {editingProjectId && (
                      <button
                        type="button"
                        onClick={handleCancelEditProject}
                        className="flex items-center justify-center space-x-1.5 px-5 py-2.5 bg-slate-200 hover:bg-slate-300 active:bg-slate-400 text-slate-700 text-sm font-semibold rounded-lg cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                        <span>Batal</span>
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* Existing Projects Table */}
              <div className="space-y-4">
                <h4 className="font-bold text-slate-900 text-base">Daftar Proyek Saat Ini ({projects.length})</h4>
                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                        <th className="p-4">Proyek</th>
                        <th className="p-4">Kategori</th>
                        <th className="p-4">Waktu</th>
                        <th className="p-4 text-center">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {projects.map((proj) => (
                        <tr key={proj.id} className="hover:bg-slate-50/50">
                          <td className="p-4 flex items-center space-x-3">
                            <img src={proj.image_url} className="h-8 w-12 object-cover rounded border" />
                            <span className="font-bold text-slate-800">{proj.title}</span>
                          </td>
                          <td className="p-4">
                            <span className="px-2 py-0.5 bg-slate-100 text-slate-600 font-mono text-[10px] rounded uppercase">{proj.category}</span>
                          </td>
                          <td className="p-4 text-slate-500">{proj.date}</td>
                          <td className="p-4 text-center">
                            <div className="flex items-center justify-center space-x-1.5">
                              <button
                                onClick={() => handleStartEditProject(proj)}
                                className="p-1.5 text-corporate-600 hover:bg-corporate-50 rounded-lg transition-colors cursor-pointer"
                                title="Edit Proyek"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteProject(proj.id)}
                                className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                title="Hapus Proyek"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: WORK HISTORY */}
          {activeSubTab === "experiences" && (
            <div className="space-y-8">
              
              <div className="space-y-4 border-b border-slate-100 pb-6 bg-slate-50/50 p-5 rounded-2xl border border-slate-200">
                <div className="pb-2">
                  <h3 className="text-lg font-bold text-slate-900">{editingExpId ? "Edit Riwayat Karir" : "Kelola Riwayat Karir"}</h3>
                  <p className="text-slate-500 text-xs">{editingExpId ? "Perbarui informasi rekam jejak karir Anda di bawah ini." : "Simpan dan organisasikan rekam jejak pekerjaan profesional Anda."}</p>
                </div>

                {/* Form */}
                <form onSubmit={handleSaveExperience} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Nama Perusahaan *</label>
                    <input
                      type="text"
                      required
                      placeholder="PT Nama Perusahaan"
                      value={expForm.company}
                      onChange={(e) => setExpForm({ ...expForm, company: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm text-slate-800"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Jabatan / Posisi *</label>
                    <input
                      type="text"
                      required
                      placeholder="Operations Specialist"
                      value={expForm.position}
                      onChange={(e) => setExpForm({ ...expForm, position: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm text-slate-800"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Periode Kerja * (e.g. 2024 - Sekarang)</label>
                    <input
                      type="text"
                      required
                      placeholder="2024 - Sekarang"
                      value={expForm.period}
                      onChange={(e) => setExpForm({ ...expForm, period: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm text-slate-800"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Lokasi Kantor</label>
                    <input
                      type="text"
                      placeholder="Jakarta, Indonesia"
                      value={expForm.location}
                      onChange={(e) => setExpForm({ ...expForm, location: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm text-slate-800"
                    />
                  </div>
                  <div className="flex items-center space-x-2 pt-6">
                    <input
                      type="checkbox"
                      id="exp-is-current"
                      checked={expForm.current}
                      onChange={(e) => setExpForm({ ...expForm, current: e.target.checked })}
                      className="h-4 w-4 rounded text-corporate-600 focus:ring-corporate-500"
                    />
                    <label htmlFor="exp-is-current" className="text-xs font-bold text-slate-700 uppercase tracking-wider">Pekerjaan Aktif Saat Ini</label>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Deskripsi Tugas & Prestasi *</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Sebutkan deskripsi tugas, KPI, serta pencapaian penting Anda di posisi ini."
                    value={expForm.description}
                    onChange={(e) => setExpForm({ ...expForm, description: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm text-slate-800"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Highlight Kompetensi (Pisahkan dengan koma)</label>
                  <input
                    type="text"
                    placeholder="SOP, CRM, Customer Satisfaction, Analisis Laporan"
                    value={expTagsInput}
                    onChange={(e) => setExpTagsInput(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm text-slate-800"
                  />
                </div>

                  <div className="flex items-center space-x-2">
                    <button
                      type="submit"
                      className="flex items-center justify-center space-x-1.5 px-5 py-2.5 bg-corporate-600 hover:bg-corporate-700 active:bg-corporate-800 text-white text-sm font-semibold rounded-lg cursor-pointer"
                    >
                      {editingExpId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                      <span>{editingExpId ? "Simpan Perubahan" : "Simpan Pengalaman"}</span>
                    </button>
                    {editingExpId && (
                      <button
                        type="button"
                        onClick={handleCancelEditExp}
                        className="flex items-center justify-center space-x-1.5 px-5 py-2.5 bg-slate-200 hover:bg-slate-300 active:bg-slate-400 text-slate-700 text-sm font-semibold rounded-lg cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                        <span>Batal</span>
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* List */}
              <div className="space-y-4">
                <h4 className="font-bold text-slate-900 text-base">Riwayat Kerja Terdaftar</h4>
                <div className="space-y-2">
                  {experiences.map((exp) => (
                    <div key={exp.id} className="flex justify-between items-start p-4 border border-slate-200 rounded-xl hover:bg-slate-50">
                      <div>
                        <h5 className="font-bold text-slate-950 text-sm sm:text-base">{exp.position}</h5>
                        <p className="text-xs text-slate-500 font-medium">{exp.company} • {exp.period}</p>
                      </div>
                      <div className="flex items-center space-x-1.5 shrink-0">
                        <button
                          onClick={() => handleStartEditExp(exp)}
                          className="p-1.5 text-corporate-600 hover:bg-corporate-50 rounded-lg transition-colors cursor-pointer"
                          title="Edit Pengalaman"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteExperience(exp.id)}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Hapus Pengalaman"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 3.5: EDUCATION MANAGEMENT */}
          {activeSubTab === "education" && (
            <div className="space-y-8">
              
              <div className="space-y-4 border-b border-slate-100 pb-6 bg-slate-50/50 p-5 rounded-2xl border border-slate-200">
                <div className="pb-2">
                  <h3 className="text-lg font-bold text-slate-900">{editingEduId ? "Edit Riwayat Pendidikan" : "Kelola Riwayat Pendidikan"}</h3>
                  <p className="text-slate-500 text-xs">{editingEduId ? "Perbarui informasi rekam jejak pendidikan Anda di bawah ini." : "Simpan dan organisasikan rekam jejak pendidikan akademik Anda."}</p>
                </div>

                {/* Form */}
                <form onSubmit={handleSaveEducation} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Nama Institusi / Universitas *</label>
                      <input
                        type="text"
                        required
                        placeholder="Universitas Indonesia, dsb."
                        value={eduForm.institution}
                        onChange={(e) => setEduForm({ ...eduForm, institution: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm text-slate-800"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Gelar Akademik *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Sarjana Administrasi Bisnis (S.A.B.)"
                        value={eduForm.degree}
                        onChange={(e) => setEduForm({ ...eduForm, degree: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm text-slate-800"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Bidang Studi *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Manajemen Operasional & Administrasi"
                        value={eduForm.field_of_study}
                        onChange={(e) => setEduForm({ ...eduForm, field_of_study: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm text-slate-800"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Periode Studi * (e.g. 2018 - 2022)</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. 2018 - 2022"
                        value={eduForm.period}
                        onChange={(e) => setEduForm({ ...eduForm, period: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm text-slate-800"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Deskripsi Aktivitas & Pencapaian</label>
                    <textarea
                      rows={3}
                      placeholder="Sebutkan IPK, organisasi, prestasi, atau detail penting lainnya selama masa studi."
                      value={eduForm.description}
                      onChange={(e) => setEduForm({ ...eduForm, description: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm text-slate-800"
                    />
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      type="submit"
                      className="flex items-center justify-center space-x-1.5 px-5 py-2.5 bg-corporate-600 hover:bg-corporate-700 active:bg-corporate-800 text-white text-sm font-semibold rounded-lg cursor-pointer"
                    >
                      {editingEduId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                      <span>{editingEduId ? "Simpan Perubahan" : "Simpan Pendidikan"}</span>
                    </button>
                    {editingEduId && (
                      <button
                        type="button"
                        onClick={handleCancelEditEdu}
                        className="flex items-center justify-center space-x-1.5 px-5 py-2.5 bg-slate-200 hover:bg-slate-300 active:bg-slate-400 text-slate-700 text-sm font-semibold rounded-lg cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                        <span>Batal</span>
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* List */}
              <div className="space-y-4">
                <h4 className="font-bold text-slate-900 text-base">Riwayat Pendidikan Terdaftar</h4>
                <div className="space-y-2">
                  {educations.map((edu) => (
                    <div key={edu.id} className="flex justify-between items-start p-4 border border-slate-200 rounded-xl hover:bg-slate-50">
                      <div>
                        <h5 className="font-bold text-slate-950 text-sm sm:text-base">{edu.degree}</h5>
                        <p className="text-xs text-slate-500 font-semibold">{edu.institution} • {edu.field_of_study}</p>
                        <p className="text-[11px] text-slate-400 font-mono mt-0.5">{edu.period}</p>
                        {edu.description && (
                          <p className="text-xs text-slate-600 mt-2 italic border-l-2 border-slate-200 pl-2">{edu.description}</p>
                        )}
                      </div>
                      <div className="flex items-center space-x-1.5 shrink-0">
                        <button
                          onClick={() => handleStartEditEdu(edu)}
                          className="p-1.5 text-corporate-600 hover:bg-corporate-50 rounded-lg transition-colors cursor-pointer"
                          title="Edit Pendidikan"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteEducation(edu.id)}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Hapus Pendidikan"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {educations.length === 0 && (
                    <p className="text-xs text-slate-400 italic">Belum ada riwayat pendidikan yang ditambahkan.</p>
                  )}
                </div>
              </div>

            </div>
          )}

          {/* TAB 4: SKILLS & CERTIFICATIONS */}
          {activeSubTab === "skills_certifications" && (
            <div className="space-y-6">
              
              <div className="border-b border-slate-100 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Kelola Keahlian & Sertifikasi</h3>
                  <p className="text-slate-500 text-xs mt-1">
                    Kelola keahlian teknis Anda atau unggah/tautkan sertifikat kompetensi profesional.
                  </p>
                </div>

                {/* Smooth Tab UI Switcher */}
                <div className="bg-slate-100 p-1 rounded-xl flex space-x-1 shrink-0 self-start sm:self-center">
                  <button
                    type="button"
                    onClick={() => setInnerTab("skills")}
                    className={`px-4 py-2 text-xs font-bold rounded-lg transition-all duration-250 cursor-pointer flex items-center space-x-1.5 ${
                      innerTab === "skills"
                        ? "bg-white text-corporate-700 shadow-sm"
                        : "text-slate-600 hover:text-slate-900 hover:bg-white/40"
                    }`}
                  >
                    <Settings className={`h-3.5 w-3.5 ${innerTab === "skills" ? "animate-spin" : ""}`} />
                    <span>Keahlian</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setInnerTab("certifications")}
                    className={`px-4 py-2 text-xs font-bold rounded-lg transition-all duration-250 cursor-pointer flex items-center space-x-1.5 ${
                      innerTab === "certifications"
                        ? "bg-white text-corporate-700 shadow-sm"
                        : "text-slate-600 hover:text-slate-900 hover:bg-white/40"
                    }`}
                  >
                    <Award className="h-3.5 w-3.5" />
                    <span>Sertifikasi</span>
                  </button>
                </div>
              </div>

              {/* Seamless Tab Panel Animation */}
              <motion.div
                key={innerTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                {innerTab === "skills" ? (
                  <div className="space-y-6">
                    <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200">
                      <h4 className="font-bold text-slate-900 text-xs sm:text-sm uppercase tracking-wider mb-4">
                        {editingSkillId ? "Edit Keterampilan" : "Tambah Keterampilan Baru"}
                      </h4>
                      {/* Form */}
                      <form onSubmit={handleSaveSkill} className="flex flex-col sm:flex-row gap-4 items-end">
                        <div className="flex-1 space-y-1.5 w-full">
                          <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Nama Keterampilan *</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Analisis Data Python"
                            value={skillForm.name}
                            onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })}
                            className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-xs sm:text-sm text-slate-800"
                          />
                        </div>
                        
                        <div className="space-y-1.5 w-full sm:w-56">
                          <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Kategori *</label>
                          <select
                            value={skillForm.category}
                            onChange={(e) => setSkillForm({ ...skillForm, category: e.target.value as any })}
                            className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-xs sm:text-sm text-slate-800"
                          >
                            <option value="admin-operations">Ops & Administrasi</option>
                            <option value="data-science">Data Science & Database</option>
                            <option value="generative-ai">Generative AI & LLM</option>
                            <option value="soft-skills">Soft Skills</option>
                          </select>
                        </div>

                        <div className="space-y-1.5 w-full sm:w-44">
                          <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Tingkat Kemahiran *</label>
                          <select
                            value={skillForm.proficiency}
                            onChange={(e) => setSkillForm({ ...skillForm, proficiency: parseInt(e.target.value) || 80 })}
                            className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-xs sm:text-sm text-slate-800"
                          >
                            <option value={50}>Pemula / Beginner (50%)</option>
                            <option value={75}>Menengah / Intermediate (75%)</option>
                            <option value={90}>Mahir / Advanced (90%)</option>
                            <option value={100}>Ahli / Expert (100%)</option>
                          </select>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto shrink-0">
                          <button
                            type="submit"
                            className="px-5 py-2.5 bg-corporate-600 hover:bg-corporate-700 active:bg-corporate-800 text-white text-xs sm:text-sm font-semibold rounded-xl h-[42px] flex items-center justify-center space-x-1.5 cursor-pointer w-full shadow-sm transition-all"
                          >
                            {editingSkillId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                            <span>{editingSkillId ? "Simpan" : "Tambah"}</span>
                          </button>
                          {editingSkillId && (
                            <button
                              type="button"
                              onClick={handleCancelEditSkill}
                              className="px-5 py-2.5 bg-slate-200 hover:bg-slate-300 active:bg-slate-400 text-slate-700 text-xs sm:text-sm font-semibold rounded-xl h-[42px] flex items-center justify-center space-x-1.5 cursor-pointer w-full transition-all"
                            >
                              <X className="h-4 w-4" />
                              <span>Batal</span>
                            </button>
                          )}
                        </div>
                      </form>
                    </div>

                    {/* Grid List with categories */}
                    <div className="space-y-3">
                      <h4 className="font-bold text-slate-900 text-base">Keahlian Terdaftar</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {skills.map((skill) => (
                          <div key={skill.id} className="flex justify-between items-center p-4 border border-slate-200 rounded-2xl hover:bg-slate-50 bg-white shadow-xs">
                            <div>
                              <span className="font-bold text-slate-800 text-xs sm:text-sm block">{skill.name}</span>
                              <div className="flex items-center space-x-1.5 mt-1.5">
                                <span className="text-[9px] bg-slate-100 border border-slate-1.5 text-slate-500 font-mono rounded-md px-1.5 py-0.5 uppercase font-bold">{skill.category.replace("-", " ")}</span>
                                <span className="text-[10px] text-corporate-600 font-bold font-mono">{skill.proficiency}%</span>
                              </div>
                            </div>
                            <div className="flex items-center space-x-1 shrink-0">
                              <button
                                onClick={() => handleStartEditSkill(skill)}
                                className="p-1.5 text-corporate-500 hover:bg-corporate-50 rounded-lg transition-colors cursor-pointer"
                                title="Edit Keterampilan"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteSkill(skill.id)}
                                className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                title="Hapus Keterampilan"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <form onSubmit={handleSaveCertification} className="space-y-4 bg-slate-50 p-5 rounded-2xl border border-slate-200">
                      <h4 className="font-bold text-slate-900 text-xs sm:text-sm uppercase tracking-wider">
                        {editingCertId ? "Edit Sertifikasi Profesional" : "Tambah Sertifikasi Baru"}
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Nama / Judul Sertifikasi *</label>
                          <input
                            type="text"
                            required
                            placeholder="Contoh: Google Advanced Data Analytics"
                            value={certForm.title}
                            onChange={(e) => setCertForm({ ...certForm, title: e.target.value })}
                            className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-xs sm:text-sm text-slate-800"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Lembaga Penerbit *</label>
                          <input
                            type="text"
                            required
                            placeholder="Contoh: Coursera / Google"
                            value={certForm.issuer}
                            onChange={(e) => setCertForm({ ...certForm, issuer: e.target.value })}
                            className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-xs sm:text-sm text-slate-800"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Waktu / Tahun Penerbitan *</label>
                          <input
                            type="text"
                            required
                            placeholder="Contoh: Maret 2025 atau 2025"
                            value={certForm.date}
                            onChange={(e) => setCertForm({ ...certForm, date: e.target.value })}
                            className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-xs sm:text-sm text-slate-800"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">ID Kredensial (Opsional)</label>
                          <input
                            type="text"
                            placeholder="Contoh: GADA-123456"
                            value={certForm.credential_id}
                            onChange={(e) => setCertForm({ ...certForm, credential_id: e.target.value })}
                            className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-xs sm:text-sm text-slate-800"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Kredensial / Link Verifikasi atau File Sertifikat</label>
                        <div className="flex items-center space-x-2">
                          <div className="flex-1 relative flex items-stretch">
                            <input
                              type="url"
                              placeholder="Contoh: https://coursera.org/verify/... atau upload file"
                              value={certForm.credential_url || ""}
                              onChange={(e) => setCertForm({ ...certForm, credential_url: e.target.value })}
                              className="w-full bg-white border border-slate-200 rounded-l-lg p-2.5 pr-28 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-corporate-500 focus:border-corporate-500"
                            />
                            <label className="absolute right-0 top-0 bottom-0 px-4 bg-slate-150 hover:bg-slate-250 active:bg-slate-300 text-slate-700 text-xs font-bold rounded-r-lg border-y border-r border-slate-200 flex items-center justify-center space-x-1.5 cursor-pointer transition-colors">
                              {isUploadingCert ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin text-corporate-600" />
                              ) : (
                                <Upload className="h-3.5 w-3.5 text-slate-600" />
                              )}
                              <span>{isUploadingCert ? "Proses..." : "Upload File"}</span>
                              <input
                                type="file"
                                accept=".pdf,image/*"
                                onChange={async (e) => {
                                  if (e.target.files && e.target.files[0]) {
                                    const file = e.target.files[0];
                                    setIsUploadingCert(true);
                                    try {
                                      const uploadedUrl = await portfolioService.uploadImage(file, `cert_${file.name}`);
                                      setCertForm((prev) => ({ ...prev, credential_url: uploadedUrl }));
                                      showFeedback("success", "File sertifikat berhasil diunggah!");
                                    } catch (err) {
                                      showFeedback("error", "Gagal mengunggah file sertifikat");
                                    } finally {
                                      setIsUploadingCert(false);
                                    }
                                  }
                                }}
                                disabled={isUploadingCert}
                                className="hidden"
                              />
                            </label>
                          </div>
                        </div>
                        <p className="text-[10px] text-slate-400">Anda bisa mengetikkan URL verifikasi secara manual atau mengunggah file dokumen sertifikat (.pdf, PNG, JPG).</p>
                      </div>

                      <div className="flex items-center space-x-2 pt-2">
                        <button
                          type="submit"
                          className="w-full sm:w-auto px-5 py-2.5 bg-corporate-600 hover:bg-corporate-700 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md cursor-pointer flex items-center justify-center space-x-1.5 transition-colors"
                        >
                          {editingCertId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                          <span>{editingCertId ? "Simpan Perubahan" : "Simpan Sertifikasi"}</span>
                        </button>
                        {editingCertId && (
                          <button
                            type="button"
                            onClick={handleCancelEditCert}
                            className="w-full sm:w-auto px-5 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs sm:text-sm font-bold rounded-xl shadow-md cursor-pointer flex items-center justify-center space-x-1.5 transition-colors"
                          >
                            <X className="h-4 w-4" />
                            <span>Batal</span>
                          </button>
                        )}
                      </div>
                    </form>

                    <div className="space-y-3">
                      <h4 className="font-bold text-slate-900 text-base">Sertifikasi Terdaftar</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {certifications.map((cert) => (
                          <div key={cert.id} className="flex justify-between items-start p-4 border border-slate-200 rounded-2xl hover:bg-slate-50 bg-white shadow-xs">
                            <div className="space-y-1.5">
                              <div>
                                <span className="font-bold text-slate-900 text-xs sm:text-sm leading-snug block">{cert.title}</span>
                                <span className="text-[11px] text-slate-500 font-semibold mt-0.5 block">Penerbit: {cert.issuer}</span>
                              </div>
                              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                <span className="text-[9px] bg-slate-100 border border-slate-200 text-slate-600 font-mono rounded px-1.5 uppercase font-bold">{cert.date}</span>
                                {cert.credential_id && (
                                  <span className="text-[9px] bg-corporate-50 text-corporate-700 font-mono rounded px-1.5 font-bold">ID: {cert.credential_id}</span>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center space-x-1.5 shrink-0">
                              <button
                                onClick={() => handleStartEditCert(cert)}
                                className="p-1.5 text-corporate-600 hover:bg-corporate-50 rounded-lg cursor-pointer"
                                title="Edit Sertifikasi"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteCertification(cert.id)}
                                className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                                title="Hapus Sertifikasi"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        ))}

                        {certifications.length === 0 && (
                          <div className="col-span-full text-center py-8 border border-dashed border-slate-200 rounded-2xl">
                            <Award className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                            <p className="text-slate-400 font-medium text-xs">Belum ada sertifikasi terdaftar.</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>

            </div>
          )}

          {/* TAB 5: CONTACT INBOX MESSAGES */}
          {activeSubTab === "messages" && (
            <div className="space-y-6">
              
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-lg font-bold text-slate-900">Kotak Pesan Masuk ({messages.length})</h3>
                <p className="text-slate-500 text-xs mt-1">Lihat dan jawab pesan yang dikirimkan oleh pengunjung portofolio Anda.</p>
              </div>

              <div className="space-y-4">
                {messages.map((msg) => (
                  <div key={msg.id} className="p-5 border border-slate-200 rounded-xl bg-slate-50 space-y-3 relative group">
                    <button
                      onClick={() => handleDeleteMessage(msg.id)}
                      className="absolute top-4 right-4 p-1.5 text-rose-600 hover:bg-rose-100 rounded-lg opacity-80 sm:opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      title="Hapus Pesan"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>

                    <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                      <div>
                        <h4 className="font-bold text-slate-950 text-sm sm:text-base">{msg.subject}</h4>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Dari: <span className="font-bold text-slate-800">{msg.name}</span> ({msg.email})
                        </p>
                      </div>
                      <span className="text-[10px] sm:text-xs text-slate-400 font-mono mt-0.5 sm:mt-0">
                        {new Date(msg.created_at).toLocaleDateString("id-ID", {
                          hour: "2-digit",
                          minute: "2-digit"
                        })}
                      </span>
                    </div>

                    <div className="p-3 bg-white border border-slate-150 rounded-lg text-slate-700 text-xs sm:text-sm whitespace-pre-wrap leading-relaxed font-sans">
                      {msg.message}
                    </div>
                  </div>
                ))}

                {messages.length === 0 && (
                  <div className="text-center py-12 border border-dashed border-slate-200 rounded-2xl">
                    <MessageSquare className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                    <p className="text-slate-400 font-medium">Kotak masuk masih kosong. Belum ada pesan baru.</p>
                  </div>
                )}
              </div>

            </div>
          )}

          {/* TAB 6: SUPABASE BEST PRACTICE & SQL CODE COPYING */}
          {activeSubTab === "sql" && (
            <div className="space-y-6">
              
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-lg font-bold text-slate-900">Panduan Sinkronisasi Supabase SQL Best Practice</h3>
                <p className="text-slate-500 text-xs mt-1">Bagaimana cara mengaktifkan cloud database PostgreSQL asli di Supabase Anda.</p>
              </div>

              {/* Real-time Connection Status & One-Click Seeder */}
              {isSupabaseConfigured ? (
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h4 className="font-bold text-emerald-900 flex items-center space-x-2 text-sm sm:text-base">
                      <span className="h-2.5 w-2.5 bg-emerald-500 rounded-full animate-pulse" />
                      <span>Supabase Cloud Terhubung & Aktif!</span>
                    </h4>
                    <p className="text-emerald-700 text-xs leading-relaxed max-w-xl">
                      Koneksi database cloud PostgreSQL aktif. Jika Anda sudah membuat tabel menggunakan SQL Editor di Supabase, Anda dapat mengklik tombol di samping untuk mengisi database dengan data awal portofolio Ilham Maulana.
                    </p>
                  </div>
                  <button
                    onClick={handleSeedData}
                    disabled={isSeeding}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md flex items-center justify-center space-x-2 cursor-pointer transition-colors shrink-0"
                  >
                    {isSeeding ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Sedang Seeding...</span>
                      </>
                    ) : (
                      <>
                        <Database className="h-4 w-4" />
                        <span>Inisialisasi Data Awal</span>
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6">
                  <h4 className="font-bold text-amber-900 flex items-center space-x-2 text-sm">
                    <span className="h-2.5 w-2.5 bg-amber-500 rounded-full animate-pulse" />
                    <span>Mode Demo Aktif (Supabase Belum Dihubungkan)</span>
                  </h4>
                  <p className="text-amber-700 text-xs mt-1.5 leading-relaxed">
                    Semua perubahan data saat ini disimpan secara lokal di browser Anda menggunakan LocalStorage. Untuk menyimpan secara permanen di database PostgreSQL asli, silakan ikuti petunjuk setup Supabase di bawah ini.
                  </p>
                </div>
              )}

              {/* Instructions */}
              <div className="space-y-3 bg-slate-50 border border-slate-200 rounded-2xl p-6">
                <h4 className="font-bold text-sm text-slate-900 flex items-center space-x-1.5">
                  <Settings className="h-4.5 w-4.5 text-corporate-600 animate-spin" />
                  <span>Langkah-langkah Setup Supabase:</span>
                </h4>
                
                <ol className="list-decimal list-inside text-xs sm:text-sm text-slate-600 space-y-2 leading-relaxed">
                  <li>Buat akun gratis di <a href="https://supabase.com" target="_blank" rel="noreferrer" className="text-corporate-600 underline font-bold">Supabase.com</a> dan buat sebuah Proyek Baru.</li>
                  <li>Buka bagian **SQL Editor** pada panel navigasi kiri dashboard Supabase Anda.</li>
                  <li>Salin seluruh skrip kueri SQL Best-Practice di bawah ini dan tempelkan (paste) di editor, lalu tekan tombol **Run**. Ini akan otomatis membuat tabel <code className="bg-slate-200 px-1 py-0.5 rounded font-mono font-bold text-[11px]">profiles</code>, <code className="bg-slate-200 px-1 py-0.5 rounded font-mono font-bold text-[11px]">projects</code>, <code className="bg-slate-200 px-1 py-0.5 rounded font-mono font-bold text-[11px]">experiences</code>, <code className="bg-slate-200 px-1 py-0.5 rounded font-mono font-bold text-[11px]">skills</code>, dan <code className="bg-slate-200 px-1 py-0.5 rounded font-mono font-bold text-[11px]">messages</code> lengkap dengan indeks, trigger, serta aturan Row Level Security (RLS) terbaik.</li>
                  <li>Buka bagian **Storage** di Supabase, buat sebuah Bucket baru bernama <code className="bg-slate-200 px-1 py-0.5 rounded font-mono font-bold text-[11px]">portfolio-images</code> secara publik.</li>
                  <li>Salin **Project URL** dan **API Anon Key** dari bagian Settings &gt; API Supabase Anda.</li>
                  <li>Buka bagian **Secrets** (Tombol Settings / Gigi Roda) di panel Google AI Studio ini, simpan variabel <code className="bg-slate-200 px-1 py-0.5 rounded font-mono font-bold text-[11px]">VITE_SUPABASE_URL</code> dan <code className="bg-slate-200 px-1 py-0.5 rounded font-mono font-bold text-[11px]">VITE_SUPABASE_ANON_KEY</code> Anda. Portofolio akan otomatis tersinkronisasi sepenuhnya secara real-time!</li>
                </ol>
              </div>

              {/* Copy SQL panel */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1">
                    <FileCode className="h-4 w-4 text-corporate-500" />
                    <span>Query SQL Best Practice (PostgreSQL)</span>
                  </span>
                  
                  <button
                    onClick={handleCopySQL}
                    className="flex items-center space-x-1 px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-700 text-xs font-bold rounded-lg border border-slate-200 transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span className="text-emerald-700">Tersalin!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Salin Kueri SQL</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="bg-slate-900 text-slate-100 rounded-xl p-4 font-mono text-[11px] overflow-auto max-h-80 custom-scrollbar border border-slate-800 select-all leading-relaxed whitespace-pre">
                  {sqlCode}
                </div>
              </div>

            </div>
          )}

        </div>
      </div>

      {/* Custom Confirmation Modal */}
      {deleteConfirm && deleteConfirm.isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4 animate-in zoom-in-95 duration-200">
            <div className="flex items-start space-x-3.5">
              <div className="p-2.5 bg-rose-50 text-rose-600 rounded-xl border border-rose-100 shrink-0">
                <Trash2 className="h-6 w-6 animate-pulse" />
              </div>
              <div className="space-y-1 text-left">
                <h3 className="text-base font-bold text-slate-900 font-display">
                  {deleteConfirm.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-sans">
                  {deleteConfirm.message}
                </p>
              </div>
            </div>
            
            <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-700 text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={deleteConfirm.onConfirm}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white text-xs sm:text-sm font-semibold rounded-lg shadow-sm transition-colors cursor-pointer"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
