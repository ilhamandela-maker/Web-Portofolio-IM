import { Profile, Project, Experience, Skill, Certification, Education } from "./types";

export const initialProfile: Profile = {
  name: "Ilham Maulana",
  title: "Operations & Admin Specialist | Data Science & Generative AI Enthusiast",
  bio: "Seorang profesional dengan latar belakang kuat di bidang Administrasi, Operasional, dan Pelayanan Pelanggan. Memiliki dedikasi tinggi dalam meningkatkan efisiensi proses bisnis, dikombinasikan dengan keahlian praktis dalam Basic Data Science dan teknologi Generative AI untuk menghadirkan solusi modern berbasis data.",
  bio_expanded: "Saya percaya bahwa masa depan administrasi dan operasional terletak pada integrasi data dan otomatisasi cerdas. Dengan pengalaman bertahun-tahun dalam mengelola alur kerja kantor, hubungan pelanggan, dan koordinasi tim, saya kini memperluas dampak saya dengan menguasai pemrograman Python, SQL database, analisis data, serta implementasi kecerdasan buatan (AI) seperti model bahasa besar (LLMs). Ini memungkinkan saya untuk tidak hanya menjalankan operasional, melainkan juga mengoptimalkan, memprediksi, dan mengotomatisasikannya.",
  email: "ilhamandela@gmail.com",
  phone: "+62 812-3456-7890",
  location: "Jakarta, Indonesia",
  avatar_url: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=400&h=400&fit=crop", // handsome Asian professional in a suit matching user uploaded photo
  linkedin: "https://linkedin.com/in/ilham-maulana", // illustrative
  github: "https://github.com/ilham-maulana"
};

export const initialProjects: Project[] = [
  {
    id: "proj-1",
    title: "Sistem Otomatisasi Draft Email Customer Service",
    description: "Aplikasi berbasis Generative AI menggunakan model Gemini untuk menyusun draft balasan email keluhan pelanggan secara otomatis. Mengurangi waktu penulisan hingga 70% dengan tetap menjaga nada profesional dan empati.",
    category: "generative-ai",
    image_url: "https://images.unsplash.com/photo-1557200134-90327ee9fafa?q=80&w=600&h=400&fit=crop",
    tags: ["Generative AI", "Gemini API", "Customer Service", "Productivity"],
    date: "Mei 2026"
  },
  {
    id: "proj-2",
    title: "Dashboard Analitik Kinerja Operasional & KPI",
    description: "Analisis data komprehensif menggunakan Python Pandas dan visualisasi berbasis web (Recharts) untuk memantau performa pelayanan pelanggan, waktu penyelesaian tiket admin, serta tingkat kepuasan.",
    category: "data-science",
    image_url: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=600&h=400&fit=crop",
    tags: ["Data Science", "Python", "SQL", "Data Analytics"],
    date: "Maret 2026"
  },
  {
    id: "proj-3",
    title: "Digitalisasi SOP & Logistik Kantor",
    description: "Desain ulang sistem manajemen aset dan dokumen logistik kantor dari form manual menjadi aplikasi database terpusat, menghemat 15 jam kerja administratif per minggu.",
    category: "operations",
    image_url: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=600&h=400&fit=crop",
    tags: ["Operations", "Database", "Process Improvement", "Admin"],
    date: "Januari 2026"
  },
  {
    id: "proj-4",
    title: "Rekomendasi Penjadwalan Cerdas dengan AI",
    description: "Purwarupa sistem AI yang memprioritaskan jadwal pelayanan pelanggan berdasarkan analisis urgensi sentimen pesan pelanggan. Menggunakan basic Natural Language Processing (NLP).",
    category: "generative-ai",
    image_url: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=600&h=400&fit=crop",
    tags: ["NLP", "Generative AI", "Operations Scheduling", "Python"],
    date: "November 2025"
  }
];

export const initialExperiences: Experience[] = [
  {
    id: "exp-1",
    company: "PT Solusi Utama Indonesia",
    position: "Operations & Customer Support Specialist",
    period: "2024 - Sekarang",
    description: "Memimpin tim administrasi dalam merancang SOP baru untuk penanganan keluhan pelanggan. Berhasil menaikkan Customer Satisfaction Score (CSAT) sebesar 18% dengan menerapkan dashboard pemantauan kinerja real-time berbasis visualisasi SQL. Melakukan otomatisasi pembuatan laporan operasional berkala menggunakan skrip pengolahan data.",
    current: true,
    tags: ["Operations", "Customer Satisfaction", "Team Coordination", "SQL Reporting"]
  },
  {
    id: "exp-2",
    company: "PT Global Logistics Corp",
    position: "Senior Administrative Specialist",
    period: "2022 - 2024",
    description: "Mengkoordinasikan kebutuhan inventaris dan administrasi untuk 5 kantor cabang. Mengaudit dokumen kepatuhan hukum operasional dan mengelola database klien utama. Berhasil mengurangi persentase kehilangan arsip hingga 0% melalui transisi arsip ke cloud storage.",
    current: false,
    tags: ["Administration", "Inventory Management", "Cloud Storage", "Database Auditing"]
  },
  {
    id: "exp-3",
    company: "CV Pelayanan Prima",
    position: "Customer Service Representative",
    period: "2020 - 2022",
    description: "Melayani rata-rata 80+ interaksi pelanggan setiap hari via telepon, live chat, dan email. Menyelesaikan konflik secara empatis dan mencatat semua umpan balik pelanggan secara detail di sistem CRM perusahaan.",
    current: false,
    tags: ["Customer Support", "CRM", "Conflict Resolution", "Interpersonal Skills"]
  }
];

export const initialSkills: Skill[] = [
  // Admin & Operations
  { id: "sk-1", name: "Administrasi Perkantoran", category: "admin-operations", proficiency: 95 },
  { id: "sk-2", name: "Optimasi Alur Kerja (SOP)", category: "admin-operations", proficiency: 90 },
  { id: "sk-3", name: "Manajemen Hubungan Pelanggan (CRM)", category: "admin-operations", proficiency: 88 },
  { id: "sk-4", name: "Koordinasi Operasional", category: "admin-operations", proficiency: 85 },

  // Data Science
  { id: "sk-5", name: "Analisis Data (Python / Pandas)", category: "data-science", proficiency: 75 },
  { id: "sk-6", name: "SQL Database (PostgreSQL / MySQL)", category: "data-science", proficiency: 80 },
  { id: "sk-7", name: "Visualisasi Data (Recharts / Tableau)", category: "data-science", proficiency: 82 },

  // Generative AI
  { id: "sk-8", name: "Prompt Engineering", category: "generative-ai", proficiency: 85 },
  { id: "sk-9", name: "LLM Integration (Gemini SDK)", category: "generative-ai", proficiency: 80 },
  { id: "sk-10", name: "AI-Powered Automation", category: "generative-ai", proficiency: 78 },

  // Soft Skills
  { id: "sk-11", name: "Empati & Active Listening", category: "soft-skills", proficiency: 95 },
  { id: "sk-12", name: "Komunikasi Publik", category: "soft-skills", proficiency: 88 },
  { id: "sk-13", name: "Kemampuan Pemecahan Masalah", category: "soft-skills", proficiency: 92 }
];

export const initialCertifications: Certification[] = [
  {
    id: "cert-1",
    title: "Google Advanced Data Analytics Professional Certificate",
    issuer: "Coursera / Google",
    date: "Maret 2025",
    credential_id: "GADA-123456",
    credential_url: "https://coursera.org/verify/google-data-analytics"
  },
  {
    id: "cert-2",
    title: "Generative AI Fundamentals",
    issuer: "Google Cloud",
    date: "Oktober 2025",
    credential_id: "GCAI-789012",
    credential_url: "https://cloud.google.com/training"
  },
  {
    id: "cert-3",
    title: "Operations Management Foundations",
    issuer: "LinkedIn Learning",
    date: "Agustus 2024"
  }
];

export const initialEducations: Education[] = [
  {
    id: "edu-1",
    institution: "Universitas Indonesia",
    degree: "Sarjana Administrasi Bisnis (S.A.B.)",
    field_of_study: "Administrasi Bisnis & Manajemen Operasional",
    period: "2018 - 2022",
    description: "Lulus dengan predikat Sangat Memuaskan (IPK 3.75). Aktif dalam organisasi kemahasiswaan bidang Manajemen Operasional dan Himpunan Mahasiswa Administrasi."
  }
];


